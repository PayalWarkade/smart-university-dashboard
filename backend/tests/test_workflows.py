from datetime import date


def login_as(client, email: str, password: str) -> tuple[str, dict]:
    response = client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
    )
    assert response.status_code == 200, response.text
    payload = response.json()
    return payload["access_token"], payload["user"]


def auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_health_and_auth_me(client):
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"

    # Unauthenticated access is rejected
    assert client.get("/auth/me").status_code == 401
    assert client.get("/api/auth/me").status_code == 401

    admin_token, admin_user = login_as(client, "admin@unismart.edu", "Admin@123")
    assert admin_user["role"] == "admin"

    me_alias = client.get("/auth/me", headers=auth_headers(admin_token))
    assert me_alias.status_code == 200
    assert me_alias.json()["email"] == "admin@unismart.edu"


def test_full_academic_workflows_and_authorization(client):
    # 1. Admin login
    admin_token, _ = login_as(client, "admin@unismart.edu", "Admin@123")
    admin_hdr = auth_headers(admin_token)

    initial_analytics = client.get("/api/analytics/overview", headers=admin_hdr)
    assert initial_analytics.status_code == 200
    initial_student_count = initial_analytics.json()["total_students"]
    initial_faculty_count = initial_analytics.json()["total_faculty"]

    # Fetch CSE department ID
    depts = client.get("/api/departments", headers=admin_hdr).json()
    cse_dept = next(d for d in depts if d["department_code"] == "CSE")

    # 2. Admin creates a student
    student_resp = client.post(
        "/api/students",
        headers=admin_hdr,
        json={
            "full_name": "Meera Kulkarni",
            "email": "meera.kulkarni@unismart.edu",
            "password": "Student@123",
            "enrollment_number": "ST900",
            "department_id": cse_dept["id"],
            "semester": 5,
            "section": "A",
            "cgpa": 7.5,
            "phone": "+91-9000000900",
            "address": "Campus Hostel D",
        },
    )
    assert student_resp.status_code == 201, student_resp.text
    created_student = student_resp.json()
    assert created_student["enrollment_number"] == "ST900"

    # 3. Admin creates faculty
    faculty_resp = client.post(
        "/api/faculty",
        headers=admin_hdr,
        json={
            "full_name": "Dr. Suresh Iyer",
            "email": "suresh.iyer@unismart.edu",
            "password": "Faculty@123",
            "employee_id": "FAC900",
            "department_id": cse_dept["id"],
            "designation": "Associate Professor",
            "phone": "+91-9000000901",
            "status": "Active",
        },
    )
    assert faculty_resp.status_code == 201, faculty_resp.text
    created_faculty = faculty_resp.json()
    assert created_faculty["employee_id"] == "FAC900"

    # Admin creates a new subject and assigns faculty
    subject_resp = client.post(
        "/api/subjects",
        headers=admin_hdr,
        json={
            "subject_name": "Distributed Systems",
            "subject_code": "CS599",
            "department_id": cse_dept["id"],
            "semester": 5,
        },
    )
    assert subject_resp.status_code == 201, subject_resp.text
    created_subject = subject_resp.json()

    # 4. Admin assigns faculty to the subject
    assign_resp = client.patch(
        f"/api/subjects/{created_subject['id']}/assign",
        headers=admin_hdr,
        json={"faculty_id": created_faculty["id"]},
    )
    assert assign_resp.status_code == 200
    assert assign_resp.json()["faculty_id"] == created_faculty["id"]

    # 5. Faculty logs in
    fac_token, fac_user = login_as(client, "suresh.iyer@unismart.edu", "Faculty@123")
    assert fac_user["role"] == "faculty"
    fac_hdr = auth_headers(fac_token)

    # Faculty sees only assigned subject(s)
    fac_subjects = client.get("/api/subjects", headers=fac_hdr)
    assert fac_subjects.status_code == 200
    fac_subject_ids = {s["id"] for s in fac_subjects.json()}
    assert fac_subject_ids == {created_subject["id"]}

    # 14. Faculty cannot access unassigned subjects (attendance/marks)
    all_subjects = client.get("/api/subjects", headers=admin_hdr).json()
    unassigned_subject = next(s for s in all_subjects if s["id"] != created_subject["id"])
    assert (
        client.get(
            f"/api/attendance?subject_id={unassigned_subject['id']}",
            headers=fac_hdr,
        ).status_code
        == 403
    )
    assert (
        client.post(
            "/api/attendance",
            headers=fac_hdr,
            json={
                "student_id": created_student["id"],
                "subject_id": unassigned_subject["id"],
                "date": date.today().isoformat(),
                "status": "present",
            },
        ).status_code
        == 403
    )
    assert (
        client.post(
            "/api/marks",
            headers=fac_hdr,
            json={
                "student_id": created_student["id"],
                "subject_id": unassigned_subject["id"],
                "exam_type": "Mid Semester 1",
                "total_marks": 100,
                "obtained_marks": 80,
            },
        ).status_code
        == 403
    )

    # 6. Faculty marks student attendance (and duplicate single insert is rejected)
    today_iso = date.today().isoformat()
    att_resp = client.post(
        "/api/attendance",
        headers=fac_hdr,
        json={
            "student_id": created_student["id"],
            "subject_id": created_subject["id"],
            "date": today_iso,
            "status": "present",
        },
    )
    assert att_resp.status_code == 201, att_resp.text
    att_id = att_resp.json()["id"]

    dup_att = client.post(
        "/api/attendance",
        headers=fac_hdr,
        json={
            "student_id": created_student["id"],
            "subject_id": created_subject["id"],
            "date": today_iso,
            "status": "absent",
        },
    )
    assert dup_att.status_code == 409

    # Faculty can edit attendance on assigned subject
    edit_att = client.put(
        f"/api/attendance/{att_id}",
        headers=fac_hdr,
        json={"status": "late"},
    )
    assert edit_att.status_code == 200
    assert edit_att.json()["status"] == "late"

    # 7. Faculty updates student marks
    mark_resp = client.post(
        "/api/marks",
        headers=fac_hdr,
        json={
            "student_id": created_student["id"],
            "subject_id": created_subject["id"],
            "exam_type": "Mid Semester 1",
            "total_marks": 100,
            "obtained_marks": 84,
        },
    )
    assert mark_resp.status_code == 201, mark_resp.text
    mark_id = mark_resp.json()["id"]

    upd_mark = client.put(
        f"/api/marks/{mark_id}",
        headers=fac_hdr,
        json={"obtained_marks": 92},
    )
    assert upd_mark.status_code == 200
    assert upd_mark.json()["obtained_marks"] == 92
    assert upd_mark.json()["grade"] == "A+"

    # 8. Student logs in
    stu_token, stu_user = login_as(client, "meera.kulkarni@unismart.edu", "Student@123")
    assert stu_user["role"] == "student"
    stu_hdr = auth_headers(stu_token)

    # 9. Student views updated attendance
    stu_att = client.get("/api/attendance/me", headers=stu_hdr)
    assert stu_att.status_code == 200
    assert stu_att.json()["total_classes"] == 1
    assert stu_att.json()["attended_classes"] == 1
    assert stu_att.json()["overall_percentage"] == 100.0

    # 10. Student views updated marks
    stu_marks = client.get("/api/marks/me", headers=stu_hdr)
    assert stu_marks.status_code == 200
    assert stu_marks.json()["cgpa"] == 9.2
    assert stu_marks.json()["records"][0]["obtained_marks"] == 92

    # 11. Admin analytics update automatically
    updated_analytics = client.get("/api/analytics/overview", headers=admin_hdr)
    assert updated_analytics.status_code == 200
    assert updated_analytics.json()["total_students"] == initial_student_count + 1
    assert updated_analytics.json()["total_faculty"] == initial_faculty_count + 1

    # 12. Unauthorized users cannot access other roles' endpoints
    assert client.get("/api/analytics/overview", headers=stu_hdr).status_code == 403
    assert client.get("/api/analytics/overview", headers=fac_hdr).status_code == 403
    assert client.get("/api/faculty", headers=stu_hdr).status_code == 403
    assert client.get("/api/faculty", headers=fac_hdr).status_code == 403
    assert (
        client.post(
            "/api/announcements",
            headers=fac_hdr,
            json={"title": "Test", "description": "Blocked"},
        ).status_code
        == 403
    )
    assert client.get("/api/settings", headers=stu_hdr).status_code == 403

    # 13. Students cannot access another student's records
    other_students = client.get("/api/students", headers=admin_hdr).json()
    other_student = next(s for s in other_students if s["id"] != created_student["id"])
    assert client.get("/api/students", headers=stu_hdr).status_code == 403
    assert (
        client.get(f"/api/students/{other_student['id']}", headers=stu_hdr).status_code
        == 403
    )
    assert (
        client.get(
            f"/api/attendance?student_id={other_student['id']}",
            headers=stu_hdr,
        ).status_code
        == 403
    )
    assert (
        client.get(
            f"/api/marks?student_id={other_student['id']}",
            headers=stu_hdr,
        ).status_code
        == 403
    )


def test_announcements_risk_and_settings(client):
    admin_token, _ = login_as(client, "admin@unismart.edu", "Admin@123")
    admin_hdr = auth_headers(admin_token)

    stu_token, _ = login_as(client, "aarav.sharma@unismart.edu", "Student@123")
    stu_hdr = auth_headers(stu_token)

    # Admin creates a student-targeted announcement
    ann_resp = client.post(
        "/api/announcements",
        headers=admin_hdr,
        json={
            "title": "Library Extended Hours",
            "description": "Library remains open until midnight during exams.",
            "target_role": "student",
            "category": "General",
            "priority": "Important",
        },
    )
    assert ann_resp.status_code == 201
    ann_id = ann_resp.json()["id"]

    stu_anns = client.get("/api/announcements", headers=stu_hdr).json()
    assert any(a["id"] == ann_id for a in stu_anns)

    # Risk prediction and persistence
    students = client.get("/api/students", headers=admin_hdr).json()
    target = students[0]
    pred = client.post(
        "/api/risk/predict",
        headers=admin_hdr,
        json={
            "attendance": 55.0,
            "cgpa": 5.5,
            "backlogs": 2,
            "study_hours": 1.0,
            "student_id": target["id"],
        },
    )
    assert pred.status_code == 200
    assert pred.json()["risk_level"] == "High"
    assert pred.json()["saved_for_student_id"] == target["id"]

    # Settings persistence
    upd_settings = client.put(
        "/api/settings",
        headers=admin_hdr,
        json={"university_name": "UniSmart Institute", "attendance_threshold": 80},
    )
    assert upd_settings.status_code == 200
    assert upd_settings.json()["university_name"] == "UniSmart Institute"
    assert upd_settings.json()["attendance_threshold"] == 80.0
