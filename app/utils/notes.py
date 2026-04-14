# # 비고 관리 함수
# import json
# from app.config import NOTES_PATH


# def load_notes():
#     """비고 정보 로드"""
#     try:
#         with open(NOTES_PATH, "r", encoding="utf-8") as f:
#             return json.load(f)
#     except FileNotFoundError:
#         return {}
#     except Exception as e:
#         print(f"Error loading notes: {e}")
#         return {}


# def save_notes(notes):
#     """비고 정보 저장"""
#     try:
#         with open(NOTES_PATH, "w", encoding="utf-8") as f:
#             json.dump(notes, f, indent=2, ensure_ascii=False)
#     except Exception as e:
#         print(f"Error saving notes: {e}")


# def get_note(port):
#     """특정 포트의 비고 가져오기"""
#     notes = load_notes()
#     return notes.get(str(port), "")


# def set_note(port, note):
#     """특정 포트의 비고 저장"""
#     notes = load_notes()
#     if note and note.strip():
#         notes[str(port)] = note.strip()
#     else:
#         notes.pop(str(port), None)
#     save_notes(notes)


# def delete_note(port):
#     """특정 포트의 비고 삭제"""
#     notes = load_notes()
#     notes.pop(str(port), None)
#     save_notes(notes)