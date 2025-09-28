from flask import render_template, request, jsonify
from app import app, db
from models import Order
from menu_data import get_menu, validate_order_items
from send_message import send_whatsapp_order
import os
import logging

@app.route('/')
def index():
    """Main page with menu display and ordering interface"""
    return render_template('index.html')

@app.route('/restaurant-dashboard')
def restaurant_dashboard():
    """Restaurant dashboard to view incoming orders"""
    try:
        # Get recent orders (last 50)
        orders = Order.query.order_by(Order.created_at.desc()).limit(50).all()
        return render_template('restaurant_dashboard.html', orders=orders)
    except Exception as e:
        logging.error(f"Error in restaurant dashboard: {str(e)}")
        return render_template('restaurant_dashboard.html', orders=[], error=str(e))

@app.route('/menu', methods=['GET'])
def get_menu_api():
    """GET /menu - Return complete menu in JSON format"""
    try:
        menu_data = get_menu()
        return jsonify({
            "success": True,
            "menu": menu_data,
            "message": "Menu retrieved successfully"
        }), 200
    except Exception as e:
        logging.error(f"Error retrieving menu: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to retrieve menu",
            "message": str(e)
        }), 500

@app.route('/order', methods=['POST'])
def create_order():
    """POST /order - Validate items, handle quantities, and store order"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "error": "No data provided"
            }), 400
        
        # Extract order data
        customer_name = data.get('customer_name', '')
        customer_phone = data.get('customer_phone', '')
        table_number = data.get('table_number', '')
        payment_method = data.get('payment_method', 'card')
        custom_amount = data.get('custom_amount')  # Custom payment amount
        card_details = data.get('card_details')  # Card details for card payments
        items = data.get('items', [])
        
        # Basic validation
        if not customer_name or not customer_phone or not table_number:
            return jsonify({
                "success": False,
                "error": "Customer name, phone, and table number are required"
            }), 400
        
        if not items:
            return jsonify({
                "success": False,
                "error": "No items in order"
            }), 400
        
        # Validate card details if card payment is selected
        if payment_method == 'card':
            if not card_details:
                return jsonify({
                    "success": False,
                    "error": "Card details are required for card payments"
                }), 400
            
            # Validate card details structure
            required_card_fields = ['card_number', 'card_expiry', 'card_cvv', 'card_holder']
            for field in required_card_fields:
                if not card_details.get(field):
                    return jsonify({
                        "success": False,
                        "error": f"Card {field.replace('_', ' ')} is required"
                    }), 400
            
            # Basic card validation
            card_number = card_details.get('card_number', '').replace(' ', '')
            if len(card_number) != 16 or not card_number.isdigit():
                return jsonify({
                    "success": False,
                    "error": "Invalid card number format"
                }), 400

        # Validate custom amount if provided
        if custom_amount is not None:
            try:
                custom_amount = float(custom_amount)
                if custom_amount <= 0:
                    return jsonify({
                        "success": False,
                        "error": "Payment amount must be greater than 0"
                    }), 400
            except (ValueError, TypeError):
                return jsonify({
                    "success": False,
                    "error": "Invalid payment amount format"
                }), 400
        
        # Validate order items
        validated_items, errors = validate_order_items(items)
        
        if errors:
            return jsonify({
                "success": False,
                "error": "Order validation failed",
                "details": errors
            }), 400
        
        # Create new order
        order = Order()
        order.customer_name = customer_name
        order.customer_phone = customer_phone
        order.table_number = table_number
        order.payment_method = payment_method
        order.payment_status = 'completed'  # Demo: All payments are successful
        order.set_items(validated_items)
        
        # Handle custom amount or calculate from items
        if custom_amount is not None and custom_amount > 0:
            order.total_amount = custom_amount
        else:
            order.calculate_total()
        
        # Save to database
        db.session.add(order)
        db.session.commit()
        
        # Log payment details after commit when order.id is available
        if custom_amount is not None and custom_amount > 0:
            logging.info(f"Order {order.id} using custom amount: ₹{custom_amount}")
        else:
            logging.info(f"Order {order.id} using calculated total: ₹{order.total_amount}")
        
        # Log card payment processing (without sensitive details)
        if payment_method == 'card' and card_details:
            masked_card = '*' * 12 + card_details.get('card_number', '')[-4:]
            logging.info(f"Order {order.id} processed card payment ending in {card_details.get('card_number', '')[-4:]} for {card_details.get('card_holder', '')}")
        
        return jsonify({
            "success": True,
            "order": order.to_dict(),
            "message": "Order created successfully"
        }), 201
        
    except Exception as e:
        logging.error(f"Error creating order: {str(e)}")
        db.session.rollback()
        return jsonify({
            "success": False,
            "error": "Failed to create order",
            "message": str(e)
        }), 500

@app.route('/send_to_kds', methods=['POST'])
def send_to_kds():
    """POST /send_to_kds - Send order to Zobaze KDS system"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "error": "No data provided"
            }), 400
        
        order_id = data.get('order_id')
        api_key = data.get('api_key', '')  # Optional API key for authentication
        
        if not order_id:
            return jsonify({
                "success": False,
                "error": "Order ID is required"
            }), 400
        
        # Get order from database
        order = Order.query.get(order_id)
        if not order:
            return jsonify({
                "success": False,
                "error": "Order not found"
            }), 404
        
        if order.kds_sent:
            return jsonify({
                "success": False,
                "error": "Order already sent to KDS"
            }), 400
        
        # Format order data for Zobaze KDS
        kds_data = {
            "order_id": order.id,
            "customer_name": order.customer_name,
            "customer_phone": order.customer_phone,
            "table_number": order.table_number,
            "items": order.get_items(),
            "total_amount": order.total_amount,
            "status": order.status,
            "timestamp": order.created_at.isoformat(),
            "api_key": api_key
        }
        
        # Here you would integrate with actual Zobaze KDS API
        # For now, we'll simulate the integration
        logging.info(f"Sending order {order_id} to Zobaze KDS: {kds_data}")
        
        # Update order as sent to KDS
        order.kds_sent = True
        order.kds_order_id = f"ZDS_{order.id}_{order.created_at.strftime('%Y%m%d_%H%M%S')}"
        order.status = "sent_to_kitchen"
        db.session.commit()
        
        return jsonify({
            "success": True,
            "message": "Order sent to Zobaze KDS successfully",
            "kds_order_id": order.kds_order_id,
            "order": order.to_dict()
        }), 200
        
    except Exception as e:
        logging.error(f"Error sending to KDS: {str(e)}")
        db.session.rollback()
        return jsonify({
            "success": False,
            "error": "Failed to send order to KDS",
            "message": str(e)
        }), 500

@app.route('/send_to_whatsapp', methods=['POST'])
def send_to_whatsapp():
    """POST /send_to_whatsapp - Send order to restaurant via SMS"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "error": "No data provided"
            }), 400
        
        order_id = data.get('order_id')
        if not order_id:
            return jsonify({
                "success": False,
                "error": "Order ID is required"
            }), 400
        
        # Get order from database
        order = Order.query.get(order_id)
        if not order:
            return jsonify({
                "success": False,
                "error": "Order not found"
            }), 404
        
        if order.kds_sent:
            return jsonify({
                "success": False,
                "error": "Order already sent to restaurant"
            }), 400
        
        # Send order via WhatsApp
        whatsapp_result = send_whatsapp_order(order)
        
        if whatsapp_result['success']:
            # Update order as sent
            order.kds_sent = True
            order.kds_order_id = whatsapp_result.get('message_sid', str(order.id))
            order.status = "confirmed"
            db.session.commit()
            
            message_method = whatsapp_result.get('method', 'SMS')
            return jsonify({
                "success": True,
                "message": f"Order sent to restaurant via {message_method} successfully",
                "whatsapp_response": whatsapp_result,
                "order": order.to_dict()
            }), 200
        else:
            return jsonify({
                "success": False,
                "error": "Failed to send order via WhatsApp",
                "details": whatsapp_result.get('error', 'Unknown error')
            }), 500
            
    except Exception as e:
        logging.error(f"Error sending to WhatsApp: {str(e)}")
        db.session.rollback()
        return jsonify({
            "success": False,
            "error": "Failed to send order via WhatsApp",
            "message": str(e)
        }), 500

@app.route('/orders', methods=['GET'])
def get_orders():
    """GET /orders - Get all orders (for admin/management)"""
    try:
        orders = Order.query.order_by(Order.created_at.desc()).all()
        return jsonify({
            "success": True,
            "orders": [order.to_dict() for order in orders],
            "count": len(orders)
        }), 200
    except Exception as e:
        logging.error(f"Error retrieving orders: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to retrieve orders",
            "message": str(e)
        }), 500

@app.route('/orders/<int:order_id>', methods=['GET'])
def get_order_by_id(order_id):
    """GET /orders/<id> - Get specific order details"""
    try:
        order = Order.query.get(order_id)
        if not order:
            return jsonify({
                "success": False,
                "error": "Order not found"
            }), 404
        
        return jsonify({
            "success": True,
            "order": order.to_dict()
        }), 200
    except Exception as e:
        logging.error(f"Error retrieving order {order_id}: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to retrieve order",
            "message": str(e)
        }), 500

@app.route('/test_sms', methods=['POST'])
def test_sms():
    """Test SMS functionality"""
    try:
        from send_message import send_whatsapp_order
        from datetime import datetime
        
        # Create a test order object
        class TestOrder:
            def __init__(self):
                self.id = 999
                self.customer_name = "Test Customer"
                self.customer_phone = "+919087817751"
                self.table_number = "Table 5"
                self.total_amount = 250.0
                self.status = "test"
                self.created_at = datetime.now()
                
            def get_items(self):
                return [
                    {"name": "Chicken Biriyani", "quantity": 1, "price": 180.0, "total": 180.0},
                    {"name": "Butter Naan", "quantity": 2, "price": 45.0, "total": 90.0}
                ]
        
        test_order = TestOrder()
        result = send_whatsapp_order(test_order)
        
        return jsonify({
            "success": True,
            "message": "Test SMS sent",
            "result": result
        }), 200
        
    except Exception as e:
        logging.error(f"Test SMS error: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
