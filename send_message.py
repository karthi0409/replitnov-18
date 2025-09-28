import os
import logging
from datetime import datetime
import pytz
from twilio.rest import Client

# Twilio configuration - using environment variables
TWILIO_ACCOUNT_SID = os.environ.get("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN") 
TWILIO_PHONE_NUMBER = os.environ.get("TWILIO_PHONE_NUMBER")
RESTAURANT_PHONE_NUMBER = "+917010583023"  # Restaurant's phone number

def send_whatsapp_order(order, phone_number=None):
    """Send order details via SMS to restaurant using Twilio"""
    try:
        # Use restaurant phone number if not specified
        if phone_number is None:
            phone_number = "7010583023"  # Restaurant number without country code
        
        # Format order message (keep it concise for SMS)
        message_text = format_order_message_sms(order)
        
        # Ensure proper phone number formatting for India
        if phone_number.startswith('91'):
            formatted_number = f'+{phone_number}'
        elif phone_number.startswith('+91'):
            formatted_number = phone_number
        else:
            formatted_number = f'+91{phone_number}'
        
        logging.info(f"Preparing to send SMS to: {formatted_number}")
        logging.info(f"Message content: {message_text}")
        
        # Check if we have a phone number configured
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        
        if not TWILIO_PHONE_NUMBER:
            # Trial account without purchased number - log order details and try email
            logging.warning("No Twilio phone number found. This is a trial account.")
            logging.info("Order notification logged successfully (Twilio trial mode)")
            
            # Create detailed order log for the restaurant
            # Convert to Indian Standard Time for logging too
            ist_timezone = pytz.timezone('Asia/Kolkata')
            if order.created_at.tzinfo is None:
                utc_time = pytz.utc.localize(order.created_at)
                ist_time = utc_time.astimezone(ist_timezone)
            else:
                ist_time = order.created_at.astimezone(ist_timezone)
                
            order_details = f"""
=== NEW ORDER RECEIVED ===
Order ID: {order.id}
Customer: {order.customer_name}
Phone: {order.customer_phone}
Table: {order.table_number}
Time: {ist_time.strftime('%d/%m/%Y %I:%M %p')} IST

ITEMS:
"""
            items = order.get_items()
            for item in items:
                order_details += f"- {item['name']} x{item['quantity']} = Rs.{item['total']:.0f}\n"
            
            order_details += f"\nTOTAL: Rs.{order.total_amount:.0f}"
            order_details += f"\nStatus: {order.status.upper()}"
            order_details += f"\n================================"
            
            # Log the complete order details
            logging.info(f"RESTAURANT ORDER NOTIFICATION:\n{order_details}")
            
            # Return success with information about trial mode
            return {
                'success': True,
                'message_sid': f'trial_order_{order.id}',
                'status': 'logged',
                'method': 'SMS (Trial Mode)',
                'to_number': formatted_number,
                'note': 'Order logged successfully. Check application logs for order details. To send actual SMS, purchase a Twilio phone number.',
                'order_details': order_details
            }
        
        # Use the US Twilio number as the from number
        twilio_from_number = "+12179969171"  # US Twilio number for sending
        
        logging.info(f"Using Twilio number: {twilio_from_number}")
        
        # Send SMS using the configured Twilio number
        message = client.messages.create(
            body=message_text,
            from_=twilio_from_number,
            to=formatted_number
        )
        
        logging.info(f"SMS sent successfully - SID: {message.sid}, Status: {message.status}, To: {formatted_number}")
        
        # Also check message status after sending
        import time
        time.sleep(2)  # Wait 2 seconds then check status
        if message.sid:
            updated_message = client.messages(message.sid).fetch()
            logging.info(f"Updated message status: {updated_message.status}, Error: {updated_message.error_code}")
            
            return {
                'success': True,
                'message_sid': message.sid,
                'status': updated_message.status,
                'method': 'SMS',
                'to_number': formatted_number,
                'error_code': updated_message.error_code
            }
        else:
            return {
                'success': False,
                'error': 'No message SID returned'
            }
        
    except Exception as e:
        logging.error(f"SMS send error: {str(e)}")
        return {
            'success': False,
            'error': str(e)
        }

def format_order_message_sms(order):
    """Format order details into a simple SMS message without emojis"""
    items = order.get_items()
    
    # Simple text message without emojis for better SMS delivery
    message = f"NEW ORDER #{order.id}\n"
    message += f"Name: {order.customer_name}\n"
    message += f"Phone: {order.customer_phone}\n"
    message += f"Table: {order.table_number}\n"
    # Convert to Indian Standard Time
    ist_timezone = pytz.timezone('Asia/Kolkata')
    if order.created_at.tzinfo is None:
        # If timezone-naive, assume UTC and convert to IST
        utc_time = pytz.utc.localize(order.created_at)
        ist_time = utc_time.astimezone(ist_timezone)
    else:
        ist_time = order.created_at.astimezone(ist_timezone)
    
    message += f"Time: {ist_time.strftime('%d/%m %I:%M%p')} IST\n\n"
    
    message += "ITEMS:\n"
    for item in items:
        message += f"- {item['name']} x{item['quantity']} = Rs.{item['total']:.0f}\n"
    
    message += f"\nTOTAL: Rs.{order.total_amount:.0f}\n"
    message += "Status: CONFIRMED\n"
    
    if order.table_number.lower() == 'takeaway':
        message += "Please prepare order for takeaway."
    else:
        message += f"Please prepare order for Table {order.table_number}."
    
    return message

def format_order_message(order):
    """Format order details into a WhatsApp message"""
    items = order.get_items()
    
    message = f"""🍽️ NEW ORDER RECEIVED 🍽️

📋 Order ID: {order.id}
👤 Customer: {order.customer_name}
📞 Phone: {order.customer_phone}
📅 Time: {order.created_at.strftime('%d/%m/%Y %I:%M %p')}

📦 ITEMS ORDERED:
"""
    
    for item in items:
        message += f"• {item['name']} x{item['quantity']} - ₹{item['total']:.2f}\n"
    
    message += f"""
💰 TOTAL AMOUNT: ₹{order.total_amount:.2f}
📍 Status: {order.status.upper()}

⏰ Please prepare this order for pickup/delivery.
"""
    
    return message