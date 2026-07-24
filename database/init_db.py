from backend.database import engine
from backend.models import Base


def create_database_schema() -> None:
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    create_database_schema()
    print("Database schema initialized.")
