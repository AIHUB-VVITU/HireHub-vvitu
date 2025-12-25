from pydantic import BaseModel
from typing import Optional, List

class AddressSchema(BaseModel):
    street: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None

class SocialLinksSchema(BaseModel):
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None

class ProfileUpdateSchema(BaseModel):
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    phone: Optional[str] = None

    branch: Optional[str] = None
    year: Optional[str] = None
    cgpa: Optional[float] = None
    backlogs: Optional[int] = None

    skills: Optional[List[str]] = None
    address: Optional[AddressSchema] = None
    socialLinks: Optional[SocialLinksSchema] = None
