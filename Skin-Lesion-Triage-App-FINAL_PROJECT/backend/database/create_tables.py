try:
    from .database import engine, Base
    from .models import User
except ImportError:
    from database.database import engine, Base
    from database.models import User

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")