from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class AddressSchema(BaseModel):
    line1: Optional[str] = None
    line2: Optional[str] = None
    landmark: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    country: Optional[str] = None
    # Keep old fields for backward compatibility
    street: Optional[str] = None

class SocialLinksSchema(BaseModel):
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None
    twitter: Optional[str] = None
    leetcode: Optional[str] = None
    youtube: Optional[str] = None

# Education Schemas
class TenthEducationSchema(BaseModel):
    board: Optional[str] = None
    school: Optional[str] = None
    year: Optional[int] = None
    percentage: Optional[float] = None
    imageUrl: Optional[str] = None

class TwelfthEducationSchema(BaseModel):
    board: Optional[str] = None
    school: Optional[str] = None
    year: Optional[int] = None
    percentage: Optional[float] = None
    stream: Optional[str] = None
    imageUrl: Optional[str] = None

class GraduationEducationSchema(BaseModel):
    college: Optional[str] = None
    branch: Optional[str] = None
    startYear: Optional[int] = None
    expectedGraduation: Optional[int] = None
    currentCgpa: Optional[float] = None
    semesterGrades: Optional[List[float]] = None
    totalBacklogs: Optional[int] = None
    clearedBacklogs: Optional[int] = None
    activeBacklogs: Optional[int] = None
    imageUrl: Optional[str] = None

class EducationSchema(BaseModel):
    tenth: Optional[TenthEducationSchema] = None
    twelfth: Optional[TwelfthEducationSchema] = None
    graduation: Optional[GraduationEducationSchema] = None

# Project Schema
class ProjectSchema(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    techStack: List[str]
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    githubLink: Optional[str] = None
    liveLink: Optional[str] = None
    role: Optional[str] = None
    teamSize: Optional[int] = None
    achievements: Optional[List[str]] = None
    order: Optional[int] = None
    imageUrl: Optional[str] = None

# Experience Schema
class ExperienceSchema(BaseModel):
    id: Optional[str] = None
    company: str
    role: str
    startDate: str
    endDate: Optional[str] = None
    current: Optional[bool] = False
    location: Optional[str] = None
    description: Optional[str] = None
    skills: Optional[List[str]] = None
    achievements: Optional[List[str]] = None
    offerLetter: Optional[str] = None
    imageUrl: Optional[str] = None

# Achievement Schema
class AchievementSchema(BaseModel):
    id: Optional[str] = None
    title: str
    organization: Optional[str] = None
    date: str
    description: Optional[str] = None
    category: Optional[str] = None
    certificate: Optional[str] = None
    imageUrl: Optional[str] = None

# Certification Schema
class CertificationSchema(BaseModel):
    id: Optional[str] = None
    name: str
    platform: Optional[str] = None
    completionDate: str
    expiryDate: Optional[str] = None
    credentialId: Optional[str] = None
    credentialUrl: Optional[str] = None
    imageUrl: Optional[str] = None

# Settings Schema
class ProfileSettingsSchema(BaseModel):
    profileVisible: Optional[bool] = True
    showContact: Optional[bool] = True


class ParentDetailsSchema(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    relation: Optional[str] = None

class ProfileUpdateSchema(BaseModel):
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    phone: Optional[str] = None
    gender: Optional[str] = None
    counselorId: Optional[str] = None

    branch: Optional[str] = None
    section: Optional[str] = None
    year: Optional[str] = None
    cgpa: Optional[float] = None
    backlogs: Optional[int] = None

    skills: Optional[List[str]] = None
    address: Optional[AddressSchema] = None
    socialLinks: Optional[SocialLinksSchema] = None
    education: Optional[EducationSchema] = None
    settings: Optional[ProfileSettingsSchema] = None
    parentDetails: Optional[ParentDetailsSchema] = None
