# Restaurant Ordering System

A modern Flask-based restaurant ordering system with secure Stripe payment integration, featuring a complete menu display, shopping cart, and order management dashboard.

## Features

- **Menu Display**: Browse restaurant menu organized by categories (Biriyani, Rice Dishes, Chicken Specials, etc.)
- **Shopping Cart**: Add items, adjust quantities, and view total before checkout
- **Multiple Payment Methods**: 
  - Card payments via Stripe (secure, real-time processing)
  - UPI (GPay, PhonePe, Paytm)
  - Cash on Delivery
- **Order Management**: Restaurant dashboard to view and manage incoming orders
- **Kitchen Display System (KDS)**: Integration capability for sending orders to kitchen
- **Responsive Design**: Bootstrap-based UI that works on all devices

## Tech Stack

- **Backend**: Python 3.11, Flask
- **Database**: SQLite (development) / PostgreSQL (production)
- **Payment Processing**: Stripe API
- **Frontend**: Bootstrap 5, Vanilla JavaScript
- **Deployment**: Vercel, Render, or AWS compatible

## Quick Start

### Local Development

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd restaurant-ordering-system
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Set up environment variables**
Create a `.env` file or set environment variables:
```bash
export STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
export SESSION_SECRET=$(python -c 'import secrets; print(secrets.token_hex(32))')
```

**Note**: For production deployments, always set `SESSION_SECRET` to a secure random value. You can generate one using:
```bash
python -c 'import secrets; print(secrets.token_hex(32))'
```

4. **Run the application**
```bash
python main.py
```

The app will be available at `http://localhost:5000`

## Deployment

### Deploy to Vercel

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Add environment variables in Vercel dashboard**
   - `STRIPE_SECRET_KEY`: Your Stripe secret key

3. **Deploy**
```bash
vercel --prod
```

The `vercel.json` configuration is already set up for serverless deployment.

### Deploy to Render

1. **Connect your GitHub repository to Render**

2. **Create a new Web Service**
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app`

3. **Add environment variables**
   - `STRIPE_SECRET_KEY`: Your Stripe secret key
   - `PYTHON_VERSION`: 3.11.0

4. **Deploy**

The `render.yaml` blueprint is included for quick setup.

### Deploy to AWS (Elastic Beanstalk)

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize and deploy**
```bash
eb init -p python-3.11 restaurant-app
eb create restaurant-env
eb setenv STRIPE_SECRET_KEY=sk_test_your_key
eb deploy
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `STRIPE_SECRET_KEY` | Stripe secret key for payment processing | Yes (for card payments) |
| `SESSION_SECRET` | Secret key for Flask sessions (use `python -c 'import secrets; print(secrets.token_hex(32))'` to generate) | **Yes for production** |
| `DATABASE_URL` | PostgreSQL connection string | No (uses SQLite by default) |

## API Endpoints

### Public Endpoints

- `GET /` - Main ordering interface
- `GET /menu` - Get complete menu data (JSON)
- `POST /order` - Create new order
- `POST /create-payment-intent` - Create Stripe payment intent for card payments

### Dashboard Endpoints

- `GET /restaurant-dashboard` - View all orders
- `GET /orders` - Get all orders (JSON)
- `GET /orders/<id>` - Get specific order details
- `POST /send_to_kds` - Send order to Kitchen Display System

## Payment Integration

### Stripe Setup

1. **Create a Stripe account** at [stripe.com](https://stripe.com)

2. **Get your API keys**
   - Go to Developers → API keys
   - Use test keys (sk_test_...) for development
   - Use live keys (sk_live_...) for production

3. **Set the environment variable**
```bash
export STRIPE_SECRET_KEY=sk_test_your_key
```

### Payment Flow

1. Customer selects items and proceeds to checkout
2. For card payments:
   - Frontend requests payment intent from `/create-payment-intent`
   - Stripe processes the payment securely
   - Order is created with payment confirmation
3. For other methods (UPI, Cash):
   - Order is created with pending payment status

## Database Schema

### Order Model

```python
- id: Integer (Primary Key)
- customer_name: String(100)
- customer_phone: String(20)
- table_number: String(20)
- items: JSON (ordered items with quantities and prices)
- total_amount: Float
- payment_method: String(50) - card, gpay, phonepe, paytm, upi, cash
- payment_status: String(20) - completed, pending
- status: String(20) - pending, confirmed, preparing, ready, delivered
- created_at: DateTime
- kds_sent: Boolean
- kds_order_id: String(100)
```

## Project Structure

```
restaurant-ordering-system/
├── api/
│   └── index.py          # Vercel entry point
├── instance/
│   └── restaurant.db     # SQLite database (gitignored)
├── static/
│   ├── css/
│   │   └── style.css
│   ├── images/           # Menu item images
│   └── js/
│       └── app.js
├── templates/
│   ├── base.html
│   ├── index.html
│   └── restaurant_dashboard.html
├── app.py                # Flask application setup
├── models.py             # Database models
├── routes.py             # API routes and endpoints
├── menu_data.py          # Menu data and validation
├── main.py               # Local development entry point
├── requirements.txt      # Python dependencies
├── pyproject.toml        # Project configuration
├── vercel.json           # Vercel deployment config
├── render.yaml           # Render deployment blueprint
└── .gitignore            # Git ignore rules
```

## Security Best Practices

- ✅ API keys stored in environment variables
- ✅ Payment processing handled by Stripe (PCI compliant)
- ✅ CORS enabled for API endpoints
- ✅ Session secrets configurable via environment
- ✅ Database connection pooling with pre-ping
- ✅ SQL injection protection via SQLAlchemy ORM

## Development Tips

1. **Testing Payments**: Use Stripe test cards:
   - Success: `4242 4242 4242 4242`
   - Declined: `4000 0000 0000 0002`
   - Use any future expiry date and any 3-digit CVV

2. **Database Migration**: For production, use PostgreSQL:
   ```bash
   export DATABASE_URL=postgresql://user:pass@host:5432/dbname
   ```

3. **Static Files**: When deploying to Vercel, static files are served from the `static/` directory automatically

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for your restaurant or learning purposes.

## Support

For issues or questions:
- Check the deployment platform's documentation
- Review Stripe integration docs at [stripe.com/docs](https://stripe.com/docs)
- Open an issue on GitHub

---

Built with ❤️ using Flask and Stripe
