from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from backend import models


def create_borrower_profile(db: Session, profile_data: dict) -> models.BorrowerProfile:
    clean_data = {k: v for k, v in profile_data.items() if k != "outstanding_balance"}
    profile = models.BorrowerProfile(**clean_data)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


def create_prediction(db: Session, record_data: dict) -> models.PredictionRecord:
    prediction = models.PredictionRecord(**record_data)
    db.add(prediction)
    db.commit()
    db.refresh(prediction)
    return prediction


def create_recovery_recommendation(db: Session, recommendation_data: dict) -> models.RecoveryRecommendation:
    recommendation = models.RecoveryRecommendation(**recommendation_data)
    db.add(recommendation)
    db.commit()
    db.refresh(recommendation)
    return recommendation


def create_generated_message(db: Session, message_data: dict) -> models.GeneratedMessage:
    message = models.GeneratedMessage(**message_data)
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def list_borrowers(db: Session, page: int = 1, page_size: int = 20, search: Optional[str] = None) -> List[models.BorrowerProfile]:
    query = db.query(models.BorrowerProfile)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (models.BorrowerProfile.first_name.ilike(search_term)) |
            (models.BorrowerProfile.last_name.ilike(search_term)) |
            (models.BorrowerProfile.borrower_id.ilike(search_term))
        )
    query = query.order_by(desc(models.BorrowerProfile.created_at))
    offset = (page - 1) * page_size
    return query.offset(offset).limit(page_size).all()


def count_borrowers(db: Session, search: Optional[str] = None) -> int:
    query = db.query(func.count(models.BorrowerProfile.id))
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (models.BorrowerProfile.first_name.ilike(search_term)) |
            (models.BorrowerProfile.last_name.ilike(search_term)) |
            (models.BorrowerProfile.borrower_id.ilike(search_term))
        )
    return query.scalar() or 0


def get_borrower_by_id(db: Session, borrower_db_id: int) -> Optional[models.BorrowerProfile]:
    return db.query(models.BorrowerProfile).filter(models.BorrowerProfile.id == borrower_db_id).first()


def get_prediction_for_borrower(db: Session, borrower_id: str) -> Optional[models.PredictionRecord]:
    return db.query(models.PredictionRecord).filter(
        models.PredictionRecord.borrower_id == borrower_id
    ).order_by(desc(models.PredictionRecord.created_at)).first()


def get_recent_predictions(db: Session, limit: int = 10) -> List[models.PredictionRecord]:
    return db.query(models.PredictionRecord).order_by(
        desc(models.PredictionRecord.created_at)
    ).limit(limit).all()

def get_recovery_recommendation(db: Session, borrower_id: str) -> Optional[models.RecoveryRecommendation]:
    return db.query(models.RecoveryRecommendation).filter(
        models.RecoveryRecommendation.borrower_id == borrower_id
    ).order_by(desc(models.RecoveryRecommendation.created_at)).first()
