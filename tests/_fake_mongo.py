"""
In-memory Mongo-like collection for unit tests (no live DB required).
"""
from __future__ import annotations

from copy import deepcopy
from typing import Any, Dict, List, Optional

from bson import ObjectId


class FakeCollection:
    def __init__(self):
        self.docs: List[dict] = []

    def insert_one(self, doc: dict):
        stored = deepcopy(doc)
        if "_id" not in stored:
            stored["_id"] = ObjectId()
        self.docs.append(stored)

        class _Result:
            inserted_id = stored["_id"]

        return _Result()

    def find_one(self, query: Optional[dict] = None, *args, **kwargs):
        query = query or {}
        for doc in self.docs:
            if self._matches(doc, query):
                return deepcopy(doc)
        return None

    def find(self, query: Optional[dict] = None, *args, **kwargs):
        query = query or {}
        return [deepcopy(d) for d in self.docs if self._matches(d, query)]

    def update_one(self, query: dict, update: dict, upsert: bool = False):
        target = None
        for doc in self.docs:
            if self._matches(doc, query):
                target = doc
                break
        if target is None:
            if not upsert:
                class _Result:
                    modified_count = 0
                    matched_count = 0
                return _Result()
            target = {"_id": ObjectId()}
            # Apply $setOnInsert-like from query equality keys
            for k, v in query.items():
                if not str(k).startswith("$"):
                    target[k] = v
            self.docs.append(target)

        if "$set" in update:
            target.update(deepcopy(update["$set"]))
        if "$push" in update:
            for key, value in update["$push"].items():
                target.setdefault(key, [])
                target[key].append(deepcopy(value))
        if "$inc" in update:
            for key, value in update["$inc"].items():
                target[key] = (target.get(key) or 0) + value

        class _Result:
            modified_count = 1
            matched_count = 1

        return _Result()

    def delete_many(self, query: Optional[dict] = None):
        query = query or {}
        before = len(self.docs)
        self.docs = [d for d in self.docs if not self._matches(d, query)]

        class _Result:
            deleted_count = before - len(self.docs)

        return _Result()

    def count_documents(self, query: Optional[dict] = None):
        return len(self.find(query))

    @staticmethod
    def _matches(doc: dict, query: dict) -> bool:
        if not query:
            return True
        for key, expected in query.items():
            if key == "$or":
                if not any(FakeCollection._matches(doc, clause) for clause in expected):
                    return False
                continue
            if key == "$and":
                if not all(FakeCollection._matches(doc, clause) for clause in expected):
                    return False
                continue
            actual = FakeCollection._dig(doc, key)
            if isinstance(expected, dict):
                if "$exists" in expected:
                    exists = key in doc or FakeCollection._dig(doc, key) is not None
                    if expected["$exists"] and not exists:
                        return False
                    if not expected["$exists"] and exists:
                        return False
                if "$ne" in expected and actual == expected["$ne"]:
                    return False
                if "$in" in expected and actual not in expected["$in"]:
                    return False
                if "$regex" in expected:
                    import re
                    pattern = expected["$regex"]
                    flags = re.I if str(expected.get("$options", "")).lower().find("i") >= 0 else 0
                    if not re.search(pattern, str(actual or ""), flags):
                        return False
                # ObjectId equality wrapped oddly — fall through
                if len(expected) == 0:
                    continue
                # If only operator keys handled above, ok; else compare raw
                non_ops = {k: v for k, v in expected.items() if not str(k).startswith("$")}
                if non_ops and actual != expected:
                    return False
            else:
                if actual != expected:
                    # ObjectId vs str
                    if str(actual) != str(expected):
                        return False
        return True

    @staticmethod
    def _dig(doc: dict, key: str):
        if key in doc:
            return doc[key]
        # dotted paths unused in our helpers today
        return None
