# HireHub Complete Database Schemas (JSON Format)

## Can this be shared with your friend?
Yes. This is possible, and this file is prepared specifically for sharing.

## Scope and Source of Truth
This schema map is extracted from the current backend codebase structure (models, route insert payloads, seed scripts, and database bindings).

Important notes:
1. MongoDB is schemaless, so production documents can still contain extra legacy fields.
2. Collections that are declared in database bindings but not actively written in code are included with status declared_only.
3. Field types below use JSON-friendly type labels (string, number, boolean, array, object, datetime, objectId, null).

## Master JSON Schema Map
{
  "database": "HireHub",
  "generatedFrom": "backend code contracts and write payloads",
  "collections": {
    "users": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "firstName": { "type": "string" },
        "lastName": { "type": "string" },
        "name": { "type": "string", "optional": true },
        "email": { "type": "string" },
        "phone": { "type": "string", "optional": true },
        "password": { "type": "string" },
        "role": {
          "type": "string",
          "allowedValues": ["student", "cdc_member", "counselor", "hod", "parent", "alumni", "cdc_director"]
        },
        "rollNumber": { "type": ["string", "null"], "optional": true },
        "branch": { "type": ["string", "null"], "optional": true },
        "year": { "type": ["number", "string"], "optional": true },
        "cgpa": { "type": ["number", "null"], "optional": true },
        "department": { "type": "string", "optional": true },
        "designation": { "type": "string", "optional": true },
        "specialization": { "type": "string", "optional": true },
        "employeeId": { "type": "string", "optional": true },
        "assignedStudents": { "type": "array", "items": "string", "optional": true },
        "isActive": { "type": "boolean", "optional": true },
        "childEmail": { "type": "string", "optional": true },
        "graduationYear": { "type": "number", "optional": true },
        "company": { "type": "string", "optional": true },
        "position": { "type": "string", "optional": true },
        "profilePhoto": { "type": "string", "optional": true },
        "isVerified": { "type": "boolean", "optional": true },
        "status": { "type": "string", "optional": true, "allowedValues": ["active"] },
        "createdAt": { "type": "datetime", "optional": true },
        "updatedAt": { "type": "datetime", "optional": true }
      }
    },

    "profiles": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "email": { "type": "string" },
        "firstName": { "type": "string", "optional": true },
        "lastName": { "type": "string", "optional": true },
        "rollno": { "type": "string", "optional": true },
        "rollNumber": { "type": "string", "optional": true },
        "phone": { "type": "string", "optional": true },
        "branch": { "type": "string", "optional": true },
        "year": { "type": ["number", "string"], "optional": true },
        "currentYear": { "type": ["number", "string"], "optional": true },
        "cgpa": { "type": ["number", "null"], "optional": true },
        "backlogs": { "type": "number", "optional": true },
        "activeBacklogs": { "type": "number", "optional": true },
        "tenthMarks": { "type": ["number", "null"], "optional": true },
        "twelfthMarks": { "type": ["number", "null"], "optional": true },
        "skills": { "type": "array", "items": "string", "optional": true },
        "projects": { "type": "array", "items": "object", "optional": true },
        "experience": { "type": "array", "items": "object", "optional": true },
        "certifications": { "type": "array", "items": "object", "optional": true },
        "education": {
          "type": "object",
          "optional": true,
          "schema": {
            "tenth": {
              "type": "object",
              "optional": true,
              "schema": {
                "board": { "type": "string", "optional": true },
                "school": { "type": "string", "optional": true },
                "year": { "type": "number", "optional": true },
                "percentage": { "type": "number", "optional": true },
                "imageUrl": { "type": "string", "optional": true }
              }
            },
            "twelfth": {
              "type": "object",
              "optional": true,
              "schema": {
                "board": { "type": "string", "optional": true },
                "school": { "type": "string", "optional": true },
                "year": { "type": "number", "optional": true },
                "percentage": { "type": "number", "optional": true },
                "stream": { "type": "string", "optional": true },
                "imageUrl": { "type": "string", "optional": true }
              }
            },
            "graduation": {
              "type": "object",
              "optional": true,
              "schema": {
                "college": { "type": "string", "optional": true },
                "branch": { "type": "string", "optional": true },
                "startYear": { "type": "number", "optional": true },
                "expectedGraduation": { "type": "number", "optional": true },
                "currentCgpa": { "type": "number", "optional": true },
                "semesterGrades": { "type": "array", "items": "number", "optional": true },
                "totalBacklogs": { "type": "number", "optional": true },
                "clearedBacklogs": { "type": "number", "optional": true },
                "activeBacklogs": { "type": "number", "optional": true },
                "imageUrl": { "type": "string", "optional": true }
              }
            }
          }
        },
        "address": {
          "type": "object",
          "optional": true,
          "schema": {
            "line1": { "type": "string", "optional": true },
            "line2": { "type": "string", "optional": true },
            "landmark": { "type": "string", "optional": true },
            "city": { "type": "string", "optional": true },
            "district": { "type": "string", "optional": true },
            "state": { "type": "string", "optional": true },
            "pincode": { "type": "string", "optional": true },
            "country": { "type": "string", "optional": true },
            "street": { "type": "string", "optional": true }
          }
        },
        "socialLinks": {
          "type": "object",
          "optional": true,
          "schema": {
            "linkedin": { "type": "string", "optional": true },
            "github": { "type": "string", "optional": true },
            "portfolio": { "type": "string", "optional": true },
            "twitter": { "type": "string", "optional": true },
            "leetcode": { "type": "string", "optional": true },
            "youtube": { "type": "string", "optional": true }
          }
        },
        "settings": {
          "type": "object",
          "optional": true,
          "schema": {
            "profileVisible": { "type": "boolean", "optional": true },
            "showContact": { "type": "boolean", "optional": true }
          }
        },
        "resumeUrl": { "type": ["string", "null"], "optional": true },
        "profilePhoto": { "type": ["string", "null"], "optional": true },
        "placementStatus": { "type": "string", "optional": true, "allowedValues": ["Active"] },
        "createdAt": { "type": "datetime", "optional": true },
        "updatedAt": { "type": "datetime", "optional": true }
      }
    },

    "drives": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "driveCode": { "type": "string" },
        "company": { "type": "string" },
        "role": { "type": "string" },
        "purpose": { "type": "string", "optional": true },
        "description": { "type": "string", "optional": true },
        "jobType": { "type": "string", "optional": true },
        "ctc": { "type": "number", "optional": true },
        "ctcBreakdown": {
          "type": "object",
          "optional": true,
          "schema": {
            "base": { "type": "number", "optional": true },
            "bonus": { "type": "number", "optional": true },
            "other": { "type": "number", "optional": true }
          }
        },
        "location": { "type": ["array", "string"], "items": "string", "optional": true },
        "deadline": { "type": "datetime", "optional": true },
        "applicationDeadline": { "type": "datetime", "optional": true },
        "postedDate": { "type": "datetime", "optional": true },
        "selectionProcess": { "type": ["array", "string"], "items": "string", "optional": true },
        "requiredDocuments": { "type": ["array", "string"], "items": "string", "optional": true },
        "requiredSkills": { "type": "array", "items": "string", "optional": true },
        "preferredSkills": { "type": "array", "items": "string", "optional": true },
        "responsibilities": { "type": "array", "items": "string", "optional": true },
        "benefits": { "type": "array", "items": "string", "optional": true },
        "eligibilityCriteria": {
          "type": ["object", "null"],
          "optional": true,
          "schema": {
            "branches": { "type": "array", "items": "string", "optional": true },
            "minCGPA": { "type": "number", "optional": true },
            "maxCgpa": { "type": "number", "optional": true },
            "minCgpa": { "type": "number", "optional": true },
            "year": { "type": "array", "items": ["string", "number"], "optional": true },
            "allowedYears": { "type": "array", "items": "number", "optional": true },
            "maxBacklogs": { "type": "number", "optional": true },
            "maxActiveBacklogs": { "type": "number", "optional": true }
          }
        },
        "pointOfContact": {
          "type": ["object", "null"],
          "optional": true,
          "schema": {
            "name": { "type": "string", "optional": true },
            "email": { "type": "string", "optional": true },
            "phone": { "type": "string", "optional": true },
            "designation": { "type": "string", "optional": true },
            "officeHours": { "type": "string", "optional": true }
          }
        },
        "contactName": { "type": "string", "optional": true },
        "contactDesignation": { "type": "string", "optional": true },
        "contactEmail": { "type": "string", "optional": true },
        "contactPhone": { "type": "string", "optional": true },
        "contactOfficeHours": { "type": "string", "optional": true },
        "updates": { "type": "array", "items": "object", "optional": true },
        "status": {
          "type": "string",
          "allowedValues": ["Active", "Closed", "Draft", "Pending Approval", "Rejected", "Expired", "active", "closed", "draft", "pending approval"]
        },
        "pendingAction": { "type": "string", "optional": true, "allowedValues": ["create", "update", "close"] },
        "isExpired": { "type": "boolean", "optional": true },
        "viewCount": { "type": "number", "optional": true },
        "applicantCount": { "type": "number", "optional": true },
        "announcedBy": { "type": "string", "optional": true },
        "createdBy": { "type": "string", "optional": true },
        "approvalRequest": { "type": "object", "optional": true },
        "approvedBy": { "type": "string", "optional": true },
        "approvedAt": { "type": "datetime", "optional": true },
        "rejectionReason": { "type": "string", "optional": true },
        "rejectedBy": { "type": "string", "optional": true },
        "rejectedAt": { "type": "datetime", "optional": true },
        "createdAt": { "type": "datetime", "optional": true },
        "updatedAt": { "type": "datetime", "optional": true }
      }
    },

    "applications": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "driveId": { "type": "string" },
        "driveCode": { "type": "string", "optional": true },
        "notificationId": { "type": "string", "optional": true },
        "email": { "type": "string" },
        "studentId": { "type": "string", "optional": true },
        "studentName": { "type": "string" },
        "rollNo": { "type": "string", "optional": true },
        "rollno": { "type": "string", "optional": true },
        "phone": { "type": "string", "optional": true },
        "branch": { "type": "string", "optional": true },
        "cgpa": { "type": "number", "optional": true },
        "company": { "type": "string", "optional": true },
        "position": { "type": "string", "optional": true },
        "package": { "type": "number", "optional": true },
        "status": {
          "type": "string",
          "allowedValues": ["applied", "shortlisted", "interview", "selected", "rejected", "withdrawn", "pending"]
        },
        "currentRound": { "type": "string", "optional": true },
        "remarks": { "type": "string", "optional": true },
        "appliedDate": { "type": ["datetime", "string"], "optional": true },
        "appliedAt": { "type": ["datetime", "string"], "optional": true },
        "nextStep": {
          "type": ["object", "null"],
          "optional": true,
          "schema": {
            "title": { "type": "string" },
            "date": { "type": ["datetime", "null"], "optional": true },
            "time": { "type": "string", "optional": true },
            "venue": { "type": "string", "optional": true }
          }
        },
        "selectionProcess": { "type": ["array", "string"], "items": "string", "optional": true },
        "roundProgress": {
          "type": "array",
          "items": {
            "type": "object",
            "schema": {
              "roundIndex": { "type": "number" },
              "roundName": { "type": "string" },
              "result": { "type": "string", "allowedValues": ["appeared", "cleared", "selected", "rejected", "withdrawn"] },
              "updatedAt": { "type": "string", "optional": true },
              "updatedBy": { "type": "string", "optional": true }
            }
          },
          "optional": true
        },
        "educationSnapshot": { "type": "object", "optional": true },
        "documents": { "type": "array", "items": "object", "optional": true },
        "selectedDocumentSources": { "type": "object", "optional": true },
        "agreedToTerms": { "type": "boolean", "optional": true },
        "applicationSource": { "type": "string", "optional": true },
        "resumeUrl": { "type": "string", "optional": true },
        "seededBy": { "type": "string", "optional": true },
        "createdAt": { "type": "datetime", "optional": true },
        "updatedAt": { "type": "datetime", "optional": true }
      }
    },

    "documents": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "rollNumber": { "type": "string" },
        "documentType": { "type": "string" },
        "fileName": { "type": "string" },
        "storedName": { "type": "string" },
        "filePath": { "type": "string" },
        "contentType": { "type": "string", "optional": true },
        "size": { "type": "number" },
        "verificationStatus": { "type": "string", "allowedValues": ["Uploaded"] },
        "uploadedAt": { "type": "datetime" },
        "driveId": { "type": "string", "optional": true },
        "applicationId": { "type": "string", "optional": true },
        "source": { "type": "string", "optional": true, "allowedValues": ["profile-copy"] },
        "sourceDriveId": { "type": "string", "optional": true }
      }
    },

    "notifications": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "email": { "type": "string" },
        "title": { "type": "string" },
        "message": { "type": "string" },
        "type": {
          "type": "string",
          "allowedValues": ["info", "success", "warning", "error", "drive_approval"]
        },
        "category": {
          "type": "string",
          "optional": true,
          "allowedValues": ["general", "announcement", "drive", "application", "document"]
        },
        "isRead": { "type": "boolean", "optional": true },
        "createdAt": { "type": "datetime", "optional": true },
        "relatedId": { "type": ["string", "null"], "optional": true },
        "actionUrl": { "type": ["string", "null"], "optional": true },
        "priority": {
          "type": "string",
          "optional": true,
          "allowedValues": ["Critical", "High", "Medium", "Low"]
        },
        "isOutdated": { "type": "boolean", "optional": true },
        "disabledFor": { "type": "array", "items": "string", "optional": true },
        "action": { "type": "string", "optional": true, "allowedValues": ["approve", "reject"] },
        "driveId": { "type": "string", "optional": true },
        "driveName": { "type": "string", "optional": true },
        "performedBy": { "type": "string", "optional": true },
        "reason": { "type": ["string", "null"], "optional": true },
        "timestamp": { "type": "datetime", "optional": true }
      }
    },

    "calendar_events": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "email": { "type": "string", "optional": true },
        "title": { "type": "string" },
        "type": { "type": "string", "optional": true, "allowedValues": ["Interview", "Deadline", "Announcement", "Drive", "other"] },
        "eventType": {
          "type": "string",
          "optional": true,
          "allowedValues": ["session", "meeting", "blocked", "interview", "deadline", "important"]
        },
        "startTime": { "type": "datetime" },
        "endTime": { "type": "datetime", "optional": true },
        "location": { "type": "string", "optional": true },
        "venue": { "type": "string", "optional": true },
        "company": { "type": "string", "optional": true },
        "companyName": { "type": "string", "optional": true },
        "description": { "type": "string", "optional": true },
        "onlineMeeting": { "type": "object", "optional": true },
        "attendees": { "type": "array", "items": "object", "optional": true },
        "isImportant": { "type": "boolean", "optional": true },
        "driveId": { "type": ["string", "null"], "optional": true },
        "counselorId": { "type": "string", "optional": true },
        "counselorName": { "type": "string", "optional": true },
        "studentId": { "type": ["string", "null"], "optional": true },
        "studentEmail": { "type": ["string", "null"], "optional": true },
        "isOnline": { "type": "boolean", "optional": true },
        "meetingLink": { "type": "string", "optional": true },
        "department": { "type": "string", "optional": true },
        "hodId": { "type": "string", "optional": true },
        "hodName": { "type": "string", "optional": true },
        "interviewType": { "type": "string", "optional": true, "allowedValues": ["written", "group discussion", "technical", "hr"] },
        "interviewRound": { "type": "string", "optional": true },
        "venues": { "type": "array", "items": "string", "optional": true },
        "coordinators": { "type": "array", "items": "string", "optional": true },
        "attachments": { "type": "array", "items": "object", "optional": true },
        "notes": { "type": "string", "optional": true },
        "reminders": { "type": "array", "items": "object", "optional": true },
        "role": { "type": "string", "optional": true, "allowedValues": ["student"] },
        "source": { "type": "string", "optional": true, "allowedValues": ["counselor"] },
        "status": { "type": "string", "optional": true, "allowedValues": ["scheduled", "completed", "cancelled", "postponed"] },
        "createdAt": { "type": "datetime", "optional": true },
        "updatedAt": { "type": "datetime", "optional": true }
      }
    },

    "placement_contacts": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "name": { "type": "string" },
        "role": { "type": "string" },
        "department": { "type": "string", "optional": true },
        "email": { "type": "string" },
        "phone": { "type": "string", "optional": true },
        "officeHours": { "type": "string", "optional": true },
        "responsibilities": { "type": "array", "items": "string", "optional": true },
        "priority": { "type": "number", "optional": true },
        "isAvailable": { "type": "boolean", "optional": true },
        "createdAt": { "type": "datetime", "optional": true }
      }
    },

    "drive_updates": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "driveId": { "type": "string" },
        "driveCode": { "type": "string", "optional": true },
        "content": { "type": "string" },
        "postedBy": {
          "type": "object",
          "schema": {
            "email": { "type": "string" },
            "name": { "type": "string" },
            "role": { "type": "string" }
          }
        },
        "createdAt": { "type": "datetime" },
        "updatedAt": { "type": "datetime" }
      }
    },

    "alumni_posts": {
      "status": "active",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "alumniId": { "type": "string" },
        "authorName": { "type": "string" },
        "authorCompany": { "type": "string", "optional": true },
        "authorPosition": { "type": "string", "optional": true },
        "authorPhoto": { "type": ["string", "null"], "optional": true },
        "isVerified": { "type": "boolean", "optional": true },
        "postType": {
          "type": "string",
          "allowedValues": ["career_advice", "success_story", "industry_insights", "q_and_a"]
        },
        "topic": { "type": "string", "optional": true },
        "advice": { "type": "string", "optional": true },
        "currentCompany": { "type": "string", "optional": true },
        "currentPosition": { "type": "string", "optional": true },
        "salary": { "type": "string", "optional": true },
        "story": { "type": "string", "optional": true },
        "keyLearnings": { "type": "array", "items": "string", "optional": true },
        "industry": { "type": "string", "optional": true },
        "trends": { "type": "array", "items": "string", "optional": true },
        "skills": { "type": "array", "items": "string", "optional": true },
        "insights": { "type": "string", "optional": true },
        "futureOutlook": { "type": "string", "optional": true },
        "question": { "type": "string", "optional": true },
        "answer": { "type": "string", "optional": true },
        "tags": { "type": "array", "items": "string", "optional": true },
        "content": { "type": "string", "optional": true },
        "mentions": { "type": "array", "items": "string", "optional": true },
        "mediaLinks": { "type": "array", "items": "string", "optional": true },
        "referenceLink": { "type": "string", "optional": true },
        "likedBy": { "type": "array", "items": "string", "optional": true },
        "likeUsers": { "type": "array", "items": "string", "optional": true },
        "likes": { "type": "number", "optional": true },
        "comments": { "type": "array", "items": "object", "optional": true },
        "commentsCount": { "type": "number", "optional": true },
        "views": { "type": "number", "optional": true },
        "viewedBy": { "type": "array", "items": "string", "optional": true },
        "visibility": { "type": "string", "optional": true, "allowedValues": ["public"] },
        "createdAt": { "type": "datetime", "optional": true },
        "updatedAt": { "type": "datetime", "optional": true }
      }
    },

    "counselor_events": {
      "status": "active_reference",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "note": { "type": "string", "description": "Collection is referenced in counselor calendar module; events are primarily written into calendar_events." }
      }
    },

    "cdc_members": {
      "status": "declared_legacy",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "note": { "type": "string", "description": "Current auth flow stores CDC members in users with role cdc_member. This collection is still declared and used by legacy middleware lookups." }
      }
    },

    "job_notifications": {
      "status": "declared_legacy",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "note": { "type": "string", "description": "Job notifications are currently transformed and stored in drives. job_notifications remains declared/backup-referenced." }
      }
    },

    "support_contacts": {
      "status": "declared_only",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "note": { "type": "string", "description": "Declared in database bindings, no active write contract found in current modules." }
      }
    },

    "announcements": {
      "status": "declared_only",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "note": { "type": "string", "description": "Declared collection; announcements are effectively delivered through notifications category=announcement in active flow." }
      }
    },

    "mock_tests": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "test_attempts": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "placement_stats": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "company_visits": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "success_stories": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "interview_prep": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "templates": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "audit_logs": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "system_settings": {
      "status": "declared_only",
      "documentSchema": { "_id": { "type": "objectId" } }
    },

    "fs.files": {
      "status": "active_gridfs",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "filename": { "type": "string", "optional": true },
        "length": { "type": "number", "optional": true },
        "chunkSize": { "type": "number", "optional": true },
        "uploadDate": { "type": "datetime", "optional": true },
        "md5": { "type": "string", "optional": true },
        "metadata": {
          "type": "object",
          "optional": true,
          "schema": {
            "userId": { "type": "string", "optional": true },
            "category": { "type": "string", "optional": true }
          }
        }
      }
    },

    "interviews": {
      "status": "observed_in_scripts_only",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "note": { "type": "string", "description": "Referenced via scripts/seed/analyze_db_sync.py for sync analysis only." }
      }
    },

    "placements": {
      "status": "observed_in_scripts_only",
      "documentSchema": {
        "_id": { "type": "objectId" },
        "note": { "type": "string", "description": "Referenced via scripts/seed/analyze_db_sync.py for sync analysis only." }
      }
    }
  }
}

## Practical explanation for your teammate
1. This file gives the complete code-level schema contract for HireHub collections.
2. Any collection marked declared_only is present in DB bindings but has no active writer in current modules.
3. For strict production completeness, run a live DB field scan to detect legacy extra keys currently stored in documents.

## If you want an even stronger shareable export
I can also generate a second file that is pure JSON only (no markdown text), ready to directly import into docs tools or validation scripts.
