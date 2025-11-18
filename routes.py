from flask import render_template, request, jsonify
from app import app, db
from models import Order
from menu_data import get_menu, validate_order_items
import os
import logging
import stripe

# Initialize Stripe with secret key
stripe.api_key = os.environ.get('STRIPE_SECRET_KEY')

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

@app.route('/create-payment-intent', methods=['POST'])
def create_payment_intent():
    """Create a Stripe Payment Intent for card payment"""
    try:
        data = request.get_json()
        amount = data.get('amount')
        
        if not amount:
            return jsonify({
                "success": False,
                "error": "Amount is required"
            }), 400
        
        # Convert to smallest currency unit (paise for INR)
        amount_in_paise = int(float(amount) * 100)
        
        # Create Payment Intent
        intent = stripe.PaymentIntent.create(
            amount=amount_in_paise,
            currency='inr',
            automatic_payment_methods={
                'enabled': True,
            },
        )
        
        return jsonify({
            "success": True,
            "clientSecret": intent.client_secret,
            "paymentIntentId": intent.id
        }), 200
        
    except Exception as e:
        logging.error(f"Error creating payment intent: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e)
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
        payment_method = data.get('payment_method', 'cash')
        payment_intent_id = data.get('payment_intent_id')  # For Stripe payments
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
        
        # Validate payment for card payments
        if payment_method == 'card':
            if not payment_intent_id:
                return jsonify({
                    "success": False,
                    "error": "Payment confirmation required for card payments"
                }), 400
            
            # Verify payment intent with Stripe
            try:
                intent = stripe.PaymentIntent.retrieve(payment_intent_id)
                if intent.status != 'succeeded':
                    return jsonify({
                        "success": False,
                        "error": "Payment not completed"
                    }), 400
            except Exception as e:
                logging.error(f"Error verifying payment: {str(e)}")
                return jsonify({
                    "success": False,
                    "error": "Payment verification failed"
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
        order.payment_status = 'completed' if payment_method == 'card' else 'pending'
        order.set_items(validated_items)
        order.calculate_total()
        
        # Save to database
        db.session.add(order)
        db.session.commit()
        
        logging.info(f"Order {order.id} created - Payment: {payment_method}, Total: ₹{order.total_amount}")
        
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

