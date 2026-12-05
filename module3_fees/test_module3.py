"""Black-box tests T1-T8 for Module 3 (plan in Assignment 2, Table 6).

Run:  python test_module3.py
The expected values are worked out by hand from the data (static/data.js), not taken from the program:
    P001 Bachelor of Computer Science (Honours): local fee RM58,500, international fee RM82,050, fixed fees RM1,209
    T1: tuition = 58,500 - 1,209 = 57,291;  50% of it = 28,645.50;  total = 58,500 - 28,645.50 = 29,854.50
    T2: 25% of 57,291 = 14,322.75;  total = 44,177.25
    T3: no scholarship;  total = 58,500
    T4: tuition = 82,050 - 1,209 = 80,841;  50% of it = 40,420.50;  total = 41,629.50
Note: the fees were updated from UTAR's website, so they differ from the older sample in Assignment 2 (RM55,100).
"""
import json
import os
import unittest

import module3_engine

HERE = os.path.dirname(os.path.abspath(__file__))


def load_data():
    with open(os.path.join(HERE, "static", "data.js"), encoding="utf-8") as f:
        text = f.read()
    return json.loads(text[text.index("{"):text.rindex("}") + 1])


DATA = load_data()
T1 = {"programme": "P001", "studentType": "Local", "qualification": "STPM", "result": 2, "income": "Up to RM50,000"}


def run(**changes):
    return module3_engine.estimate(DATA, dict(T1, **changes))


def error_fields(reply):
    return [e["field"] for e in reply["errors"]]


class BlackBoxTests(unittest.TestCase):
    def test_T1_normal(self):
        r = run()
        self.assertTrue(r["ok"])
        self.assertEqual(r["bestScholarship"]["awardPercent"], 50)
        self.assertEqual(r["scholarshipValue"], 28645.50)
        self.assertEqual(r["totalCost"], 29854.50)

    def test_T2_boundary_one_below_50_percent_tier(self):
        r = run(result=1)
        self.assertEqual(r["bestScholarship"]["awardPercent"], 25)
        self.assertEqual(r["scholarshipValue"], 14322.75)
        self.assertEqual(r["totalCost"], 44177.25)

    def test_T3_boundary_no_scholarship(self):
        r = run(result=0)
        self.assertIsNone(r["bestScholarship"])
        self.assertEqual(r["scholarshipValue"], 0)
        self.assertEqual(r["totalCost"], 58500)

    def test_T4_international(self):
        r = run(studentType="International")
        self.assertEqual(r["programmeFee"], 82050)
        self.assertEqual(r["scholarshipValue"], 40420.50)
        self.assertEqual(r["totalCost"], 41629.50)

    def test_T5_negative_count(self):
        r = run(result=-1)
        self.assertFalse(r["ok"])
        self.assertIn("result", error_fields(r))

    def test_T6_not_a_whole_number(self):
        r = run(result=1.5)
        self.assertFalse(r["ok"])
        self.assertIn("result", error_fields(r))

    def test_T7_cgpa_above_4(self):
        r = run(qualification="Foundation/Diploma", result=4.5)
        self.assertFalse(r["ok"])
        self.assertIn("result", error_fields(r))

    def test_T8_spm_into_bachelor(self):
        r = run(qualification="SPM", result=8)
        self.assertFalse(r["ok"])
        self.assertEqual(error_fields(r), ["entry"])
        self.assertIn("Foundation programme first", r["errors"][0]["message"])

    def test_ranking_order_and_scores(self):
        # Worked example in 2.2.2: the 50% rule (min 2 As) scores 0.70, the 25% rule (min 1 A) scores 0.45
        r = run()
        self.assertEqual([(x["awardPercent"], x["score"]) for x in r["ranked"]], [(50, 0.7), (25, 0.45)])


# SPM into P002 Foundation in Science: local fee RM14,850, fixed fees RM1,209, so tuition = 13,641
SPM = {"programme": "P002", "studentType": "Local", "qualification": "SPM", "income": "Up to RM50,000"}


def run_spm(**changes):
    return module3_engine.estimate(DATA, dict(SPM, **changes))


class GradeTests(unittest.TestCase):
    """A+, A and A- are told apart. UTAR: SPM 100% needs "8As (A+ and A only)", 50% needs "8As"."""

    def test_G1_eight_a_plus_or_a_gets_100_percent(self):
        r = run_spm(grades={"A+": 5, "A": 3})
        self.assertTrue(r["ok"])
        self.assertEqual(r["bestScholarship"]["ruleId"], "S001")
        self.assertEqual(r["scholarshipValue"], 13641)        # 100% of 13,641
        self.assertEqual(r["totalCost"], 1209)                # only the fixed fees are left
        self.assertNotIn("S001", [o["ruleId"] for o in r["otherOptions"]])

    def test_G2_an_a_minus_drops_to_50_percent(self):
        r = run_spm(grades={"A+": 5, "A": 2, "A-": 1})        # 8 As, but only 7 are A+ or A
        self.assertEqual(r["profile"]["result"], 8)
        self.assertEqual(r["bestScholarship"]["ruleId"], "S002")
        self.assertEqual(r["scholarshipValue"], 6820.50)      # 50% of 13,641
        self.assertEqual(r["totalCost"], 8029.50)

    def test_G3_count_only_cannot_check_a_plus_rule(self):
        r = run_spm(result=8)                                 # no grades: S001 is only listed as an option
        self.assertEqual(r["bestScholarship"]["ruleId"], "S002")
        self.assertIn("S001", [o["ruleId"] for o in r["otherOptions"]])

    def test_G4_stpm_a_minus_is_not_counted(self):
        r = run(grades={"A": 1, "A-": 2}, result=None)
        self.assertEqual(r["profile"]["result"], 1)
        self.assertEqual(r["bestScholarship"]["awardPercent"], 25)
        self.assertEqual(r["profile"]["gradeText"], "1 A, 2 A- (1 counted as A)")

    def test_G5_a_level_a_star_counts(self):
        r = run(qualification="A-Level", grades={"A*": 2, "A": 1}, result=None)
        self.assertEqual(r["profile"]["result"], 3)
        self.assertEqual(r["bestScholarship"]["awardPercent"], 100)

    def test_G6_too_many_subjects(self):
        r = run(grades={"A": 4, "A-": 2}, result=None)        # STPM allows at most 5
        self.assertFalse(r["ok"])
        self.assertEqual(error_fields(r), ["result"])

    def test_G7_unknown_grade(self):
        r = run(grades={"A+": 2}, result=None)                # STPM has no A+
        self.assertFalse(r["ok"])
        self.assertIn("A, A-", r["errors"][0]["message"])

    def test_G8_not_a_whole_number(self):
        r = run_spm(grades={"A+": 1.5})
        self.assertFalse(r["ok"])
        self.assertEqual(error_fields(r), ["result"])

    def test_G9_grades_for_cgpa(self):
        r = run(qualification="Foundation/Diploma", grades={"A": 2}, result=None)
        self.assertFalse(r["ok"])
        self.assertEqual(error_fields(r), ["result"])


# Postgraduate: P085 Master in Data Science, local fee RM23,344, international fee RM39,870.
# UTAR rules: Malaysian UTAR alumni RM500 off tuition (S040); international UTAR alumni RM2,000 off (S039).
PG = {"programme": "P085", "studentType": "Local", "qualification": "Bachelor's degree"}


def run_pg(**changes):
    return module3_engine.estimate(DATA, dict(PG, **changes))


class PostgraduateTests(unittest.TestCase):
    def test_P1_malaysian_utar_alumnus(self):
        r = run_pg(utarAlumni=True)                       # no result and no income needed
        self.assertTrue(r["ok"])
        self.assertIsNone(r["bestScholarship"])           # no results-based scholarship for postgraduate
        self.assertEqual(r["alumniRebate"]["ruleId"], "S040")
        self.assertEqual(r["totalCost"], 22844)           # 23,344 - 500

    def test_P2_international_utar_alumnus(self):
        r = run_pg(studentType="International", utarAlumni=True)
        self.assertEqual(r["alumniRebate"]["ruleId"], "S039")
        self.assertEqual(r["totalCost"], 37870)           # 39,870 - 2,000

    def test_P3_not_an_alumnus(self):
        r = run_pg()
        self.assertIsNone(r["alumniRebate"])
        self.assertEqual(r["totalCost"], 23344)           # full fee
        options = [o["ruleId"] for o in r["otherOptions"]]
        self.assertIn("S040", options)                    # shown as "if you graduated from UTAR"
        self.assertIn("S050", options)                    # Star Education Fund, by application

    def test_P4_stpm_into_postgraduate(self):
        r = run_pg(qualification="STPM", result=3, income="Up to RM50,000")
        self.assertFalse(r["ok"])
        self.assertEqual(error_fields(r), ["entry"])
        self.assertIn("needs a Bachelor's degree", r["errors"][0]["message"])

    def test_P5_degree_into_bachelor(self):
        r = run(qualification="Bachelor's degree", result=None)
        self.assertFalse(r["ok"])
        self.assertEqual(error_fields(r), ["entry"])

    def test_P6_alumni_rebate_only_for_postgraduate(self):
        r = run(utarAlumni=True)                          # P001 Bachelor: the alumni rules do not apply
        self.assertIsNone(r["alumniRebate"])
        self.assertEqual(r["totalCost"], 29854.50)


if __name__ == "__main__":
    unittest.main(verbosity=2)
