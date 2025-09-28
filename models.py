from app import db
from datetime import datetime
import json

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(100))
    customer_phone = db.Column(db.String(20))
    table_number = db.Column(db.String(20))  # Table number or takeaway
    items = db.Column(db.Text)  # JSON string of ordered items
    total_amount = db.Column(db.Float, default=0.0)
    payment_method = db.Column(db.String(50), default='cash')  # Payment method used
    payment_status = db.Column(db.String(20), default='completed')  # Payment status
    status = db.Column(db.String(20), default='pending')  # pending, confirmed, preparing, ready, delivered
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    kds_sent = db.Column(db.Boolean, default=False)
    kds_order_id = db.Column(db.String(100))
    
    def get_items(self):
        """Parse items JSON string to Python object"""
        if self.items:
            return json.loads(self.items)
        return []
    
    def set_items(self, items_list):
        """Convert items list to JSON string"""
        self.items = json.dumps(items_list)
    
    def calculate_total(self):
        """Calculate total amount from items"""
        items = self.get_items()
        total = 0.0
        for item in items:
            total += item.get('price', 0) * item.get('quantity', 1)
        self.total_amount = total
        return total
    
    def to_dict(self):
        """Convert order to dictionary for JSON response"""
        return {
            'id': self.id,
            'customer_name': self.customer_name,
            'customer_phone': self.customer_phone,
            'table_number': self.table_number,
            'items': self.get_items(),
            'total_amount': self.total_amount,
            'payment_method': self.payment_method,
            'payment_status': self.payment_status,
            'status': self.status,
            'created_at': self.created_at.isoformat(),
            'kds_sent': self.kds_sent,
            'kds_order_id': self.kds_order_id
        }
