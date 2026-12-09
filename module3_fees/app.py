"""Flask backend for Module 3 (Tuition Fees & Scholarship Information).

It reads the programmes and scholarships tables from MySQL and sends them to the
web page as JSON, in the same shape as the team's shared JSON format.

Run:  python app.py      then open  http://127.0.0.1:5000
"""
import os
import pymysql
import json
from flask import Flask, jsonify, redirect, request, send_from_directory, Response
import module3_engine

# The team chatbot (Module 6) that answers fee, scholarship and cost-estimate questions in a conversation
MP_CHATBOT_URL = os.environ.get("MP_CHATBOT_URL", "http://localhost:8006/chat.html?skipintro")

app = Flask(__name__, static_folder="static", static_url_path="")

# Database settings. Change them here or set environment variables.
# XAMPP default: user "root" with an empty password.
DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "localhost"),
    "user": os.environ.get("DB_USER", "root"),
    "password": os.environ.get("DB_PASSWORD", ""),
    "database": os.environ.get("DB_NAME", "admission_chatbot"),
    "charset": "utf8mb4",
}


def get_rows(sql):
    """Run a SELECT and return a list of dictionaries."""
    connection = pymysql.connect(cursorclass=pymysql.cursors.DictCursor, **DB_CONFIG)
    try:
        with connection.cursor() as cursor:
            cursor.execute(sql)
            return cursor.fetchall()
    finally:
        connection.close()


def run_sql(sql, params=()):
    """Run an INSERT / REPLACE / DELETE with parameters and save the change."""
    connection = pymysql.connect(**DB_CONFIG)
    try:
        with connection.cursor() as cursor:
            cursor.execute(sql, params)
        connection.commit()
    finally:
        connection.close()


def num(value):
    """MySQL DECIMAL comes back as Decimal. Turn it into a normal number for JSON."""
    if value is None:
        return None
    number = float(value)
    return int(number) if number == int(number) else number


def split_list(text):
    """'Feb/Jun/Nov' -> ['Feb', 'Jun', 'Nov'] (None stays None)."""
    return text.split("/") if text else None


def source_of(row):
    return {
        "url": row["source_url"],
        "dateAccessed": str(row["date_accessed"]) if row["date_accessed"] else None,
        "type": row["source_type"],
        "status": row["status"],
    }


def programme_to_json(row):
    return {
        "programmeId": row["programme_id"],
        "name": row["name"],
        "level": row["level"],
        "category": row.get("category"),
        "campus": split_list(row["campus"]),
        "durationYears": num(row["duration_years"]),
        "totalFeeLocalRm": num(row["total_fee_local_rm"]),
        "fixedFeesRm": num(row["fixed_fees_rm"]),
        "totalFeeIntl": num(row["total_fee_intl"]),
        "intlCurrency": row["intl_currency"],
        "intakes": split_list(row["intakes"]),
        "feeNote": row["fee_note"],
        "source": source_of(row),
    }


def scholarship_to_json(row):
    return {
        "ruleId": row["rule_id"],
        "name": row["name"],
        "appliesTo": row["applies_to"],
        "qualification": row["qualification"],
        "metric": row["metric"],
        "minValue": num(row["min_value"]),
        "maxValue": num(row["max_value"]),
        "incomeCapRm": num(row["income_cap_rm"]),
        "citizenship": row["citizenship"],
        "awardType": row["award_type"],
        "awardValue": num(row["award_value"]),
        "autoAwarded": bool(row.get("auto_awarded", 1)),
        "conditions": row.get("conditions"),
        "application": row.get("application"),
        "source": source_of(row),
    }


@app.route("/chat", strict_slashes=False)
def chat_page():
    """Module 3's questions are answered by the team chatbot (MP Chatbot), so /chat sends the student there."""
    return redirect(MP_CHATBOT_URL)


@app.route("/")
@app.route("/estimate", strict_slashes=False)
@app.route("/fees", strict_slashes=False)
@app.route("/scholarships", strict_slashes=False)
@app.route("/aid", strict_slashes=False)
def home():
    """The student pages. Each section has its own address; the page shows the part that matches it."""
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/data")
def api_data():
    """Module 3 data in the team's shared JSON format."""
    try:
        programmes = get_rows("SELECT * FROM programmes ORDER BY programme_id")
        scholarships = get_rows("SELECT * FROM scholarships ORDER BY rule_id")
    except Exception as error:
        return jsonify({"error": "Could not read the database: " + str(error)}), 500
    return jsonify({
        "module3": {
            "programmes": [programme_to_json(r) for r in programmes],
            "scholarships": [scholarship_to_json(r) for r in scholarships],
        }
    })


# ---------------------------------------------------------------------------
# Data entry and file handling (Prototype 2)
# ---------------------------------------------------------------------------
PROGRAMME_LEVELS = ("Foundation", "Bachelor", "Postgraduate")


class BadData(Exception):
    """Raised when a record sent by the admin page or a JSON file is not valid."""


def need_text(record, key, label):
    value = record.get(key)
    if not isinstance(value, str) or not value.strip():
        raise BadData(label + " is required.")
    return value.strip()


def opt_number(record, key, label, minimum=0):
    value = record.get(key)
    if value is None or value == "":
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise BadData(label + " must be a number.")
    if value < minimum:
        raise BadData(label + " cannot be negative.")
    return value


def need_number(record, key, label):
    value = opt_number(record, key, label)
    if value is None:
        raise BadData(label + " is required.")
    return value


def join_list(value):
    """['Feb', 'Jun'] -> 'Feb/Jun' (a plain string is kept as it is)."""
    if isinstance(value, list):
        return "/".join(str(v).strip() for v in value if str(v).strip()) or None
    return value or None


def source_columns(record):
    source = record.get("source") or {}
    return (source.get("url") or None, source.get("dateAccessed") or None,
            source.get("type") or None, source.get("status") or None)


def programme_sql(record):
    """Check a programme record and return (sql, values). Raises BadData if it is not valid."""
    pid = need_text(record, "programmeId", "Programme ID")
    level = need_text(record, "level", "Level")
    if level not in PROGRAMME_LEVELS:
        raise BadData("Level must be Foundation, Bachelor or Postgraduate.")
    campus = join_list(record.get("campus"))
    if not campus:
        raise BadData("Campus is required.")
    category = record.get("category")
    category = category.strip() if isinstance(category, str) and category.strip() else None
    values = (
        pid, need_text(record, "name", "Programme name"), level, category, campus,
        need_number(record, "durationYears", "Length of study"),
        need_number(record, "totalFeeLocalRm", "Local fee"),
        need_number(record, "fixedFeesRm", "Fixed fees"),
        opt_number(record, "totalFeeIntl", "International fee"),
        record.get("intlCurrency") or None,
        join_list(record.get("intakes")),
        record.get("feeNote") or None,
    ) + source_columns(record)
    sql = ("REPLACE INTO programmes (programme_id, name, level, category, campus, duration_years, "
           "total_fee_local_rm, fixed_fees_rm, total_fee_intl, intl_currency, intakes, fee_note, "
           "source_url, date_accessed, source_type, status) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)")
    return sql, values


def scholarship_sql(record):
    """Check a scholarship record and return (sql, values). Raises BadData if it is not valid."""
    rid = need_text(record, "ruleId", "Rule ID")
    values = (
        rid, need_text(record, "name", "Scholarship name"),
        need_text(record, "appliesTo", "Applies to"),
        need_text(record, "qualification", "Qualification"),
        need_text(record, "metric", "Metric"),
        opt_number(record, "minValue", "Minimum value"),
        opt_number(record, "maxValue", "Maximum value"),
        opt_number(record, "incomeCapRm", "Income limit"),
        need_text(record, "citizenship", "Citizenship"),
        need_text(record, "awardType", "Award type"),
        opt_number(record, "awardValue", "Award value"),
        0 if record.get("autoAwarded") is False else 1,
        record.get("conditions") or None,
        record.get("application") or None,
    ) + source_columns(record)
    sql = ("REPLACE INTO scholarships (rule_id, name, applies_to, qualification, metric, min_value, "
           "max_value, income_cap_rm, citizenship, award_type, award_value, auto_awarded, conditions, "
           "application, source_url, date_accessed, source_type, status) "
           "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)")
    return sql, values


def error_reply(error):
    if isinstance(error, BadData):
        return jsonify({"error": str(error)}), 400
    return jsonify({"error": "Database problem: " + str(error)}), 500


@app.route("/admin")
def admin_page():
    return send_from_directory(app.static_folder, "admin.html")


@app.route("/api/programmes/<pid>", methods=["PUT"])
def put_programme(pid):
    record = request.get_json(silent=True) or {}
    record["programmeId"] = pid
    try:
        run_sql(*programme_sql(record))
    except Exception as error:
        return error_reply(error)
    return jsonify({"saved": pid})


@app.route("/api/programmes/<pid>", methods=["DELETE"])
def delete_programme(pid):
    try:
        run_sql("DELETE FROM programmes WHERE programme_id = %s", (pid,))
    except Exception as error:
        return error_reply(error)
    return jsonify({"deleted": pid})


@app.route("/api/scholarships/<rid>", methods=["PUT"])
def put_scholarship(rid):
    record = request.get_json(silent=True) or {}
    record["ruleId"] = rid
    try:
        run_sql(*scholarship_sql(record))
    except Exception as error:
        return error_reply(error)
    return jsonify({"saved": rid})


@app.route("/api/scholarships/<rid>", methods=["DELETE"])
def delete_scholarship(rid):
    try:
        run_sql("DELETE FROM scholarships WHERE rule_id = %s", (rid,))
    except Exception as error:
        return error_reply(error)
    return jsonify({"deleted": rid})


@app.route("/api/export")
def export_file():
    """Download the Module 3 data as a JSON file (the team's shared format)."""
    reply = api_data()
    if isinstance(reply, tuple):
        return reply
    text = json.dumps(reply.get_json(), indent=2, ensure_ascii=False)
    return Response(text, mimetype="application/json",
                    headers={"Content-Disposition": "attachment; filename=module3_data.json"})


@app.route("/api/import", methods=["POST"])
def import_file():
    """Read an uploaded JSON file and save its module3 records into MySQL.

    Existing records with the same ID are replaced. The whole file is checked
    first, so one bad record means nothing is saved.
    """
    upload = request.files.get("file")
    if upload is None:
        return jsonify({"error": "No file was uploaded."}), 400
    try:
        data = json.loads(upload.read().decode("utf-8-sig"))
    except (ValueError, UnicodeDecodeError):
        return jsonify({"error": "The file is not valid JSON."}), 400
    section = data.get("module3") if isinstance(data, dict) else None
    if not isinstance(section, dict):
        return jsonify({"error": 'The file must have a "module3" section.'}), 400
    programmes = section.get("programmes") or []
    scholarships = section.get("scholarships") or []
    if not isinstance(programmes, list) or not isinstance(scholarships, list):
        return jsonify({"error": "programmes and scholarships must be lists."}), 400
    # Check every record first, so one bad record means nothing is saved
    statements = []
    try:
        for number, record in enumerate(programmes, 1):
            try:
                statements.append(programme_sql(record))
            except BadData as error:
                raise BadData("Programme " + str(number) + ": " + str(error))
        for number, record in enumerate(scholarships, 1):
            try:
                statements.append(scholarship_sql(record))
            except BadData as error:
                raise BadData("Scholarship " + str(number) + ": " + str(error))
    except BadData as error:
        return jsonify({"error": str(error)}), 400
    try:
        for sql, params in statements:
            run_sql(sql, params)
    except Exception as error:
        return error_reply(error)
    return jsonify({"programmes": len(programmes), "scholarships": len(scholarships)})


# ---------------------------------------------------------------------------
# The Module 3 data (MySQL, or static/data.js when the database is not running)
# ---------------------------------------------------------------------------


def load_module3_data():
    """Module 3 data from MySQL, or from static/data.js if MySQL cannot be reached."""
    try:
        programmes = get_rows("SELECT * FROM programmes ORDER BY programme_id")
        scholarships = get_rows("SELECT * FROM scholarships ORDER BY rule_id")
        return {"module3": {
            "programmes": [programme_to_json(r) for r in programmes],
            "scholarships": [scholarship_to_json(r) for r in scholarships],
        }}
    except Exception:
        path = os.path.join(app.static_folder, "data.js")
        with open(path, encoding="utf-8") as f:
            text = f.read()
        return json.loads(text[text.index("{"):text.rindex("}") + 1])


# ---------------------------------------------------------------------------
# Module 3 estimate for other modules and interfaces (the team's chatbot).
# Same rules and numbers as static/module3.js. Input and output are described in README.txt.
# ---------------------------------------------------------------------------
@app.route("/api/module3/estimate", methods=["POST"])
def api_module3_estimate():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"ok": False, "errors": [{"field": "body", "message": "Send a JSON object."}]}), 400
    reply = module3_engine.estimate(load_module3_data(), body)
    return jsonify(reply), (200 if reply["ok"] else 400)


if __name__ == "__main__":
    # Debug mode (auto-reload and the in-browser error page) is off by default: that error page can run code.
    # Turn it on only while developing:  set FLASK_DEBUG=1  (PowerShell: $env:FLASK_DEBUG="1")  then python app.py
    app.run(debug=os.environ.get("FLASK_DEBUG", "").strip().lower() in ("1", "true", "yes"), port=5000)
