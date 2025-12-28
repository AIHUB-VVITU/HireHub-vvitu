# seed/seed_mock_tests.py

from core.database import mock_tests
from bson import ObjectId
from datetime import datetime


def seed_mock_tests():
    """Seed sample mock tests"""
    
    # Check if already seeded
    if mock_tests.count_documents({}) > 0:
        print("[INFO] Mock tests already seeded. Skipping...")
        return
    
    sample_tests = [
        {
            "_id": ObjectId(),
            "title": "Quantitative Aptitude - Basic Level",
            "category": "Aptitude",
            "difficulty": "Beginner",
            "description": "Test your basic quantitative aptitude skills with questions on arithmetic, percentages, and ratios.",
            "duration": 20,
            "questions": [
                {
                    "id": ObjectId(),
                    "question": "What is 25% of 80?",
                    "options": ["15", "20", "25", "30"],
                    "correctAnswer": "20"
                },
                {
                    "id": ObjectId(),
                    "question": "If a shirt originally costs ₹800 and is on sale for 20% off, what is the sale price?",
                    "options": ["₹600", "₹640", "₹720", "₹760"],
                    "correctAnswer": "₹640"
                },
                {
                    "id": ObjectId(),
                    "question": "The ratio of boys to girls in a class is 3:2. If there are 15 boys, how many girls are there?",
                    "options": ["8", "10", "12", "15"],
                    "correctAnswer": "10"
                },
                {
                    "id": ObjectId(),
                    "question": "A train travels 120 km in 2 hours. What is its average speed?",
                    "options": ["50 km/h", "60 km/h", "70 km/h", "80 km/h"],
                    "correctAnswer": "60 km/h"
                },
                {
                    "id": ObjectId(),
                    "question": "If 5 pens cost ₹100, how much do 8 pens cost?",
                    "options": ["₹140", "₹150", "₹160", "₹180"],
                    "correctAnswer": "₹160"
                },
                {
                    "id": ObjectId(),
                    "question": "What is the simple interest on ₹1000 at 5% per annum for 2 years?",
                    "options": ["₹50", "₹100", "₹150", "₹200"],
                    "correctAnswer": "₹100"
                },
                {
                    "id": ObjectId(),
                    "question": "A rectangle has length 10 cm and width 5 cm. What is its area?",
                    "options": ["30 cm²", "40 cm²", "50 cm²", "60 cm²"],
                    "correctAnswer": "50 cm²"
                },
                {
                    "id": ObjectId(),
                    "question": "If x + 5 = 12, what is the value of x?",
                    "options": ["5", "6", "7", "8"],
                    "correctAnswer": "7"
                },
                {
                    "id": ObjectId(),
                    "question": "What is 3/4 expressed as a percentage?",
                    "options": ["65%", "70%", "75%", "80%"],
                    "correctAnswer": "75%"
                },
                {
                    "id": ObjectId(),
                    "question": "A person invests ₹5000 and gets ₹500 as profit. What is the profit percentage?",
                    "options": ["5%", "8%", "10%", "12%"],
                    "correctAnswer": "10%"
                }
            ],
            "isActive": True,
            "createdBy": "admin@hirehub.com",
            "createdAt": datetime.utcnow()
        },
        {
            "_id": ObjectId(),
            "title": "Logical Reasoning - Pattern Recognition",
            "category": "Aptitude",
            "difficulty": "Intermediate",
            "description": "Enhance your logical reasoning skills with pattern recognition and series completion questions.",
            "duration": 25,
            "questions": [
                {
                    "id": ObjectId(),
                    "question": "Complete the series: 2, 4, 8, 16, __",
                    "options": ["24", "28", "32", "36"],
                    "correctAnswer": "32"
                },
                {
                    "id": ObjectId(),
                    "question": "If CODE is written as DPEF, how is GAME written?",
                    "options": ["HBNF", "HBMF", "GBNF", "HCNF"],
                    "correctAnswer": "HBNF"
                },
                {
                    "id": ObjectId(),
                    "question": "Find the odd one out: 3, 5, 7, 9, 12",
                    "options": ["3", "5", "9", "12"],
                    "correctAnswer": "12"
                },
                {
                    "id": ObjectId(),
                    "question": "Complete: ACE, BDF, CEG, __",
                    "options": ["DFH", "DGI", "EFH", "DEH"],
                    "correctAnswer": "DFH"
                },
                {
                    "id": ObjectId(),
                    "question": "If all roses are flowers and some flowers are red, which statement is definitely true?",
                    "options": ["All roses are red", "Some roses are red", "All flowers are roses", "None of these"],
                    "correctAnswer": "None of these"
                },
                {
                    "id": ObjectId(),
                    "question": "Complete the number series: 1, 4, 9, 16, 25, __",
                    "options": ["30", "35", "36", "40"],
                    "correctAnswer": "36"
                },
                {
                    "id": ObjectId(),
                    "question": "If A=1, B=2, C=3, what is the value of CAT?",
                    "options": ["24", "26", "28", "30"],
                    "correctAnswer": "24"
                },
                {
                    "id": ObjectId(),
                    "question": "Find the next letter: A, D, G, J, __",
                    "options": ["K", "L", "M", "N"],
                    "correctAnswer": "M"
                }
            ],
            "isActive": True,
            "createdBy": "admin@hirehub.com",
            "createdAt": datetime.utcnow()
        },
        {
            "_id": ObjectId(),
            "title": "Python Programming Fundamentals",
            "category": "Technical",
            "difficulty": "Beginner",
            "description": "Test your knowledge of Python basics including data types, loops, and functions.",
            "duration": 30,
            "questions": [
                {
                    "id": ObjectId(),
                    "question": "Which of the following is a mutable data type in Python?",
                    "options": ["Tuple", "String", "List", "Integer"],
                    "correctAnswer": "List"
                },
                {
                    "id": ObjectId(),
                    "question": "What is the output of: print(type([]))?",
                    "options": ["<class 'tuple'>", "<class 'list'>", "<class 'dict'>", "<class 'set'>"],
                    "correctAnswer": "<class 'list'>"
                },
                {
                    "id": ObjectId(),
                    "question": "Which keyword is used to define a function in Python?",
                    "options": ["func", "function", "def", "define"],
                    "correctAnswer": "def"
                },
                {
                    "id": ObjectId(),
                    "question": "What is the output of: 5 // 2?",
                    "options": ["2", "2.5", "3", "2.0"],
                    "correctAnswer": "2"
                },
                {
                    "id": ObjectId(),
                    "question": "Which method is used to add an element at the end of a list?",
                    "options": ["add()", "append()", "insert()", "push()"],
                    "correctAnswer": "append()"
                },
                {
                    "id": ObjectId(),
                    "question": "What does the 'len()' function do?",
                    "options": ["Returns the length of an object", "Returns the type of object", "Converts to integer", "None of these"],
                    "correctAnswer": "Returns the length of an object"
                },
                {
                    "id": ObjectId(),
                    "question": "Which of these is NOT a valid variable name in Python?",
                    "options": ["my_var", "_var", "var123", "123var"],
                    "correctAnswer": "123var"
                },
                {
                    "id": ObjectId(),
                    "question": "What is the output of: print('Hello' + 'World')?",
                    "options": ["Hello World", "HelloWorld", "Hello+World", "Error"],
                    "correctAnswer": "HelloWorld"
                },
                {
                    "id": ObjectId(),
                    "question": "Which loop is used to iterate over a sequence in Python?",
                    "options": ["while", "for", "do-while", "foreach"],
                    "correctAnswer": "for"
                },
                {
                    "id": ObjectId(),
                    "question": "What does the 'break' statement do in a loop?",
                    "options": ["Skips current iteration", "Exits the loop", "Pauses the loop", "Restarts the loop"],
                    "correctAnswer": "Exits the loop"
                }
            ],
            "isActive": True,
            "createdBy": "admin@hirehub.com",
            "createdAt": datetime.utcnow()
        },
        {
            "_id": ObjectId(),
            "title": "Data Structures & Algorithms",
            "category": "Coding",
            "difficulty": "Advanced",
            "description": "Advanced test on data structures, algorithms, time complexity, and problem-solving.",
            "duration": 45,
            "questions": [
                {
                    "id": ObjectId(),
                    "question": "What is the time complexity of binary search?",
                    "options": ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
                    "correctAnswer": "O(log n)"
                },
                {
                    "id": ObjectId(),
                    "question": "Which data structure uses LIFO principle?",
                    "options": ["Queue", "Stack", "Tree", "Graph"],
                    "correctAnswer": "Stack"
                },
                {
                    "id": ObjectId(),
                    "question": "What is the worst-case time complexity of QuickSort?",
                    "options": ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
                    "correctAnswer": "O(n²)"
                },
                {
                    "id": ObjectId(),
                    "question": "In a binary tree, what is the maximum number of nodes at level 3?",
                    "options": ["4", "6", "8", "16"],
                    "correctAnswer": "8"
                },
                {
                    "id": ObjectId(),
                    "question": "Which sorting algorithm is most efficient for small datasets?",
                    "options": ["Merge Sort", "Quick Sort", "Insertion Sort", "Heap Sort"],
                    "correctAnswer": "Insertion Sort"
                },
                {
                    "id": ObjectId(),
                    "question": "What data structure is used to implement BFS?",
                    "options": ["Stack", "Queue", "Heap", "Tree"],
                    "correctAnswer": "Queue"
                },
                {
                    "id": ObjectId(),
                    "question": "What is the space complexity of a recursive function with depth n?",
                    "options": ["O(1)", "O(n)", "O(log n)", "O(n²)"],
                    "correctAnswer": "O(n)"
                },
                {
                    "id": ObjectId(),
                    "question": "Which algorithm is used to find the shortest path in a graph?",
                    "options": ["DFS", "BFS", "Dijkstra's", "All of these"],
                    "correctAnswer": "Dijkstra's"
                }
            ],
            "isActive": True,
            "createdBy": "admin@hirehub.com",
            "createdAt": datetime.utcnow()
        },
        {
            "_id": ObjectId(),
            "title": "HR & Behavioral Questions",
            "category": "HR",
            "difficulty": "Intermediate",
            "description": "Prepare for HR interviews with common behavioral and situational questions.",
            "duration": 15,
            "questions": [
                {
                    "id": ObjectId(),
                    "question": "What is your greatest strength?",
                    "options": ["Technical skills", "Communication", "Problem-solving", "All of these"],
                    "correctAnswer": "All of these"
                },
                {
                    "id": ObjectId(),
                    "question": "How do you handle workplace conflicts?",
                    "options": ["Avoid them", "Discuss openly", "Report to manager", "Ignore"],
                    "correctAnswer": "Discuss openly"
                },
                {
                    "id": ObjectId(),
                    "question": "What motivates you at work?",
                    "options": ["Money only", "Learning opportunities", "Job title", "Office location"],
                    "correctAnswer": "Learning opportunities"
                },
                {
                    "id": ObjectId(),
                    "question": "Where do you see yourself in 5 years?",
                    "options": ["Same position", "Leadership role", "Different company", "Haven't thought about it"],
                    "correctAnswer": "Leadership role"
                },
                {
                    "id": ObjectId(),
                    "question": "How do you prioritize tasks when everything is urgent?",
                    "options": ["Do easiest first", "Based on deadlines and impact", "Random order", "Ask others to do it"],
                    "correctAnswer": "Based on deadlines and impact"
                }
            ],
            "isActive": True,
            "createdBy": "admin@hirehub.com",
            "createdAt": datetime.utcnow()
        }
    ]
    
    mock_tests.insert_many(sample_tests)
    print(f"[SUCCESS] Seeded {len(sample_tests)} mock tests")


if __name__ == "__main__":
    seed_mock_tests()
