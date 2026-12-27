"""
AI service for ML/AI operations like image classification and duplicate detection.
"""

import os
from typing import Optional, Dict, Tuple
from app.config import get_settings


class AIService:
    """Service for AI-powered features."""
    
    def __init__(self):
        self.settings = get_settings()
    
    async def classify_issue_from_image(
        self,
        image_url: str,
    ) -> Dict[str, any]:
        """
        Classify issue type from image using Google Vision API or OpenAI Vision.
        Returns classification, confidence, and suggested severity.
        """
        # For MVP, return mock data. Integrate with Gemini/OpenAI in production.
        return {
            "classification": "pothole",
            "confidence": 0.92,
            "suggested_severity": "high",
            "description": "Large pothole detected with potential safety hazard",
        }
    
    async def detect_duplicate_reports(
        self,
        description: str,
        city: str,
        latitude: float,
        longitude: float,
    ) -> Optional[str]:
        """
        Detect similar nearby reports using embeddings and semantic search.
        Returns ID of similar report if found, else None.
        """
        # For MVP, return None. Integrate with embeddings service in production.
        return None
    
    async def enhance_description(self, description: str) -> str:
        """
        Improve poorly written descriptions using LLM.
        """
        # For MVP, return as-is. Use OpenAI/Gemini for enhancement in production.
        return description
    
    async def calculate_priority_score(
        self,
        severity: str,
        issue_type: str,
        upvote_count: int,
        age_hours: int,
    ) -> float:
        """
        Calculate priority score for AI-based prioritization.
        Higher score = higher priority.
        """
        severity_weight = {
            "critical": 1.0,
            "high": 0.7,
            "medium": 0.4,
            "low": 0.1,
        }
        
        issue_weight = {
            "pothole": 0.9,
            "broken_streetlight": 0.8,
            "water_leakage": 0.8,
            "drainage": 0.7,
            "garbage": 0.5,
            "road_damage": 0.85,
            "waterlogging": 0.9,
        }
        
        base_score = severity_weight.get(severity, 0.5) * issue_weight.get(issue_type, 0.5)
        upvote_factor = 1 + (upvote_count * 0.1)
        age_factor = min(1 + (age_hours / 24 * 0.5), 2.0)  # Cap at 2x
        
        return base_score * upvote_factor * age_factor
