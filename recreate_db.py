#!/usr/bin/env python3
"""
Script to recreate the database with correct schema
"""

from app import app, db
import models

def recreate_database():
    """Drop all tables and recreate with current schema"""
    with app.app_context():
        # Drop all existing tables
        db.drop_all()
        print("Dropped all existing tables")
        
        # Create all tables with current schema
        db.create_all()
        print("Created all tables with current schema")
        
        print("Database recreated successfully!")

if __name__ == "__main__":
    recreate_database()