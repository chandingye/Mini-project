/* Module 3: Tuition Fees & Scholarship Information - the calculation engine.
   No page code here, so any interface (this prototype, the team's chatbot) can use it.
   The classes follow the class diagram in the design (Figure 4):
     DataRepository      loads the programme and scholarship data
     StudentProfile      holds the student's input and checks it
     ScholarshipMatcher  filters, scores and ranks the scholarship rules   (innovation)
     CostEstimator       works out the scholarship value and total cost     (innovation)

   Quick use:
     var m3 = Module3.create(sharedData);          // sharedData = { module3: { programmes, scholarships } }
     var r  = m3.estimate({ programme: "P001", studentType: "Local", qualification: "STPM",
                            result: 2, income: "Up to RM50,000", familyLink: false });
     if (r.ok) { r.totalCost ... } else { r.errors ... }
     Grades can be given instead of a count, so A+ / A / A- are told apart:
       m3.estimate({ ..., qualification: "SPM", grades: { "A+": 5, "A": 3, "A-": 1 } })
   The same estimate is available from the server: POST /api/module3/estimate (see README.txt). */
(function (root) {
  "use strict";

  // ---- Settings (assumptions for the prototype) ----
  // Result rules for each qualification. "count" means number of As, "cgpa" means CGPA.
  // For "count", the student can give the number of subjects at each A grade ("grades"):
  //   countsAsA  the grades counted as an "A" by the scholarship rules
  //   topGrades  the grades allowed by a rule whose metric is "A_count (A+ and A only)"
  // SPM: UTAR's 100% tier says "8As (A+ and A only)" and the 50% tier just "8As", so A- counts for the other tiers.
  // STPM: only A is counted. A- (3.67 points) is not an A (confirmed).
  // A-Level: A* and A both count. UEC: A1 and A2 are both A grades.
  var QUALIFICATIONS = {
    "SPM":                { type: "count", max: 10, label: "Number of As", hint: "How many subjects you got at each grade (0 to 10 in total)",
                            grades: ["A+", "A", "A-"], countsAsA: ["A+", "A", "A-"], topGrades: ["A+", "A"] },
    "STPM":               { type: "count", max: 5,  label: "Number of As", hint: "How many subjects you got at each grade (0 to 5 in total). Only A counts as an A",
                            grades: ["A", "A-"], countsAsA: ["A"] },
    "A-Level":            { type: "count", max: 4,  label: "Number of As", hint: "How many subjects you got at each grade (0 to 4 in total)",
                            grades: ["A*", "A"], countsAsA: ["A*", "A"] },
    "UEC":                { type: "count", max: 10, label: "Number of As", hint: "How many subjects you got at each grade (0 to 10 in total)",
                            grades: ["A1", "A2"], countsAsA: ["A1", "A2"] },
    "Foundation/Diploma": { type: "cgpa",  max: 4,  label: "CGPA",         hint: "Number from 0.00 to 4.00" },
    // Postgraduate study: no UTAR rule depends on the degree grade, so no result is asked ("none")
    "Bachelor's degree":  { type: "none",  max: 0,  label: "Result",       hint: "No result needed: no postgraduate rule depends on your degree grade" }
  };
  // Which programme level each qualification can enter. SPM alone cannot enter a degree.
  var ENTRY_LEVEL = { "SPM": "Foundation", "STPM": "Bachelor", "A-Level": "Bachelor", "UEC": "Bachelor", "Foundation/Diploma": "Bachelor",
                      "Bachelor's degree": "Postgraduate" };
  // Best possible result of each qualification, used to scale the academic match to 0..1
  var BEST = { "SPM": 10, "STPM": 5, "A-Level": 4, "UEC": 10, "Foundation/Diploma": 4 };
  var WEIGHTS = { w1: 0.4, w2: 0.6 };   // w1: academic match, w2: award size (starting values)
  var INCOME_BANDS = ["Up to RM50,000", "RM50,001 to RM100,000", "Above RM100,000"];
  var INCOME_LOWER = { "Up to RM50,000": 0, "RM50,001 to RM100,000": 50001, "Above RM100,000": 100001 };
  var FEE_NOTE = "This is an estimate. UTAR says the total fee may vary by about 10%.";
  var POSTGRAD_NOTE = "Postgraduate study has no scholarship given automatically for results. Only the UTAR alumni rebate is " +
    "taken off; scholarships you apply for are listed as other options.";

  // ---- Small helpers ----
  function round2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
  function isNum(x) { return typeof x === "number" && !isNaN(x); }

  // Accept "Local" / "local" / "Malaysian" and "International" / "foreign"
  function normType(v) {
    var t = String(v == null ? "" : v).trim().toLowerCase();
    if (t === "local" || t === "malaysian") { return "Local"; }
    if (t === "international" || t === "foreign") { return "International"; }
    return null;
  }
  // Accept the exact names in any case, plus "Foundation" / "Diploma" / "CGPA"
  function normQual(v) {
    var t = String(v == null ? "" : v).trim().toLowerCase();
    if (!t) { return null; }
    var keys = Object.keys(QUALIFICATIONS);
    for (var i = 0; i < keys.length; i++) { if (keys[i].toLowerCase() === t) { return keys[i]; } }
    if (t === "alevel" || t === "a level") { return "A-Level"; }
    if (t === "foundation" || t === "diploma" || t === "cgpa") { return "Foundation/Diploma"; }
    if (/^(bachelor'?s?( degree)?|degree|undergraduate degree|first degree)$/.test(t)) { return "Bachelor's degree"; }
    return null;
  }
  // A band name, or a yearly household income in RM (a number) that is turned into a band
  function incomeBand(v) {
    if (v == null || v === "") { return null; }
    if (INCOME_BANDS.indexOf(v) !== -1) { return v; }
    var n = Number(String(v).replace(/[,\s]/g, "").replace(/^rm/i, ""));
    if (!isNum(n) || n < 0) { return null; }
    return n <= 50000 ? INCOME_BANDS[0] : (n <= 100000 ? INCOME_BANDS[1] : INCOME_BANDS[2]);
  }

  // Grades by subject count, e.g. SPM { "A+": 5, "A": 3, "A-": 1 }.
  // Returns { ok, error, grades, counted, top, total, text }:
  //   counted  number of As the rules count (countsAsA)
  //   top      number of A+ / A for "A+ and A only" rules (null when the qualification has no such rule)
  function gradeSummary(qual, grades) {
    var rule = QUALIFICATIONS[qual];
    if (!rule || rule.type !== "count") { return { ok: false, error: "Grades can only be given for SPM, STPM, A-Level or UEC." }; }
    if (!grades || typeof grades !== "object" || Array.isArray(grades)) { return { ok: false, error: "Grades must be given as { grade: number of subjects }." }; }
    var clean = {}, total = 0, counted = 0, top = 0, keys = Object.keys(grades);
    for (var i = 0; i < keys.length; i++) {
      var g = String(keys[i]).trim().toUpperCase();
      if (rule.grades.indexOf(g) === -1) { return { ok: false, error: "For " + qual + " the grades are " + rule.grades.join(", ") + ", not " + keys[i] + "." }; }
      var v = grades[keys[i]];
      var n = (v === null || v === undefined || String(v).trim() === "") ? 0 : (typeof v === "boolean" ? NaN : Number(v));
      if (!isNum(n) || n < 0 || !Number.isInteger(n)) { return { ok: false, error: "The number of " + g + " grades must be a whole number from 0." }; }
      clean[g] = (clean[g] || 0) + n;
    }
    var ordered = {};
    rule.grades.forEach(function (g) {
      var n = clean[g] || 0;
      ordered[g] = n;
      total += n;
      if (rule.countsAsA.indexOf(g) !== -1) { counted += n; }
      if (rule.topGrades && rule.topGrades.indexOf(g) !== -1) { top += n; }
    });
    if (total > rule.max) { return { ok: false, error: "That is " + total + " subjects in total, but " + qual + " allows at most " + rule.max + "." }; }
    var parts = rule.grades.filter(function (g) { return ordered[g] > 0; }).map(function (g) { return ordered[g] + " " + g; });
    var text = (parts.length ? parts.join(", ") : "No A grades") +
      (counted !== total ? " (" + counted + " counted as A" + (counted === 1 ? "" : "s") + ")" : "");
    return { ok: true, grades: ordered, counted: counted, top: rule.topGrades ? top : null, total: total, text: text };
  }

  // ---- DataRepository ----
  function DataRepository(shared) {
    var m = (shared && shared.module3) || shared || {};
    this.programmes = m.programmes || [];
    this.scholarships = m.scholarships || [];
  }
  DataRepository.prototype.loadProgrammes = function () { return this.programmes; };
  DataRepository.prototype.loadScholarships = function () { return this.scholarships; };
  // By ID ("P001") or by the exact programme name (any case)
  DataRepository.prototype.findProgramme = function (key) {
    if (key && typeof key === "object") { return key; }
    var k = String(key == null ? "" : key).trim().toLowerCase();
    if (!k) { return null; }
    return this.programmes.find(function (p) { return p.programmeId.toLowerCase() === k || p.name.toLowerCase() === k; }) || null;
  };

  // ---- StudentProfile ----
  function StudentProfile(input) {
    input = input || {};
    this.programmeKey = input.programme;
    this.studentType = normType(input.studentType);
    this.qualification = normQual(input.qualification);
    this.result = (input.result === null || input.result === undefined || String(input.result).trim() === "") ? null : Number(input.result);
    // Optional grade breakdown, e.g. { "A+": 5, "A": 3, "A-": 1 }. When given it sets the result.
    this.grades = (input.grades === null || input.grades === undefined) ? null : input.grades;
    this.topResult = null;   // number of A+ / A, known only from a grade breakdown
    this.gradeText = null;
    this.incomeBand = incomeBand(input.income);
    this.familyLink = input.familyLink === true;
    this.alumni = input.utarAlumni === true;   // graduated from UTAR (postgraduate alumni rebates)
    this.programme = null;
  }
  // Checks every field. Returns { ok, errors: [{ field, message }] } and fills this.programme.
  StudentProfile.prototype.validate = function (repo) {
    var errors = [];
    function add(field, message) { errors.push({ field: field, message: message }); }
    var p = repo.findProgramme(this.programmeKey);
    if (this.programmeKey == null || this.programmeKey === "") { add("programme", "Please choose a programme."); }
    else if (!p) { add("programme", "Programme " + this.programmeKey + " is not in the data."); }
    this.programme = p;

    if (!this.studentType) { add("studentType", "Student type must be Local or International."); }

    var rule = QUALIFICATIONS[this.qualification];
    if (!rule) { add("qualification", "Please choose a qualification: SPM, STPM, A-Level, UEC, Foundation/Diploma or Bachelor's degree."); }
    else if (rule.type === "none") { this.result = null; this.grades = null; }   // nothing to check
    else if (this.grades !== null) {
      var g = gradeSummary(this.qualification, this.grades);
      if (!g.ok) { add("result", g.error); }
      else { this.grades = g.grades; this.result = g.counted; this.topResult = g.top; this.gradeText = g.text; }
    }
    else if (this.result === null) { add("result", "Please enter your result."); }
    else if (!isNum(this.result) || this.result < 0 || this.result > rule.max) { add("result", "The value must be between 0 and " + rule.max + "."); }
    else if (rule.type === "count" && !Number.isInteger(this.result)) { add("result", "The number of As must be a whole number."); }

    // Income only matters for rules with an income limit; no postgraduate rule has one
    if (!this.incomeBand && !(rule && rule.type === "none")) { add("income", "Please choose a household income band."); }

    var entry = entryProblem(p, this.qualification);
    if (entry) { add("entry", entry); }
    return { ok: errors.length === 0, errors: errors };
  };
  // Can this qualification enter the level of this programme? Returns the message, or null when it can.
  function entryProblem(programme, qual) {
    if (!programme || !ENTRY_LEVEL[qual]) { return null; }
    var need = ENTRY_LEVEL[qual];
    if (programme.level === need) { return null; }
    if (programme.level === "Postgraduate") {
      return "A postgraduate programme needs a Bachelor's degree. Please choose \"Bachelor's degree\" as the qualification.";
    }
    if (need === "Postgraduate") {
      return "A Bachelor's degree leads to postgraduate study (Postgraduate Diploma, Master's or PhD). Please choose a postgraduate programme.";
    }
    return need === "Foundation"
      ? "SPM cannot go straight into a degree. With SPM you can apply for a Foundation programme first."
      : "A " + qual + " holder is placed in a Bachelor programme, not a " + programme.level + " programme. Please choose a Bachelor programme.";
  }

  // ---- ScholarshipMatcher (innovation) ----
  function ScholarshipMatcher(scholarships, weights) {
    this.scholarships = scholarships;
    this.w1 = (weights || WEIGHTS).w1;
    this.w2 = (weights || WEIGHTS).w2;
  }
  function isMKFMHS(p) { return /MK FMHS/.test(p.category || ""); }
  function isMBBS(p) { return /M\.B\.B\.S/.test(p.name); }
  // Does a rule's "appliesTo" cover this programme?
  function appliesToProgramme(r, p) {
    var a = r.appliesTo || "";
    if (a === "Foundation") { return p.level === "Foundation"; }
    if (a === "Undergraduate (except MK FMHS)") { return p.level === "Bachelor" && !isMKFMHS(p); }
    if (a === "Undergraduate (MK FMHS, except M.B.B.S.)") { return p.level === "Bachelor" && isMKFMHS(p) && !isMBBS(p); }
    if (a === "Undergraduate (M.B.B.S. only)") { return isMBBS(p); }
    if (a === "Postgraduate") { return p.level === "Postgraduate"; }
    var ok = (/Foundation/.test(a) && p.level === "Foundation") || (/Undergraduate/.test(a) && p.level === "Bachelor") ||
             (/Postgraduate/.test(a) && p.level === "Postgraduate");
    if (ok && /except Health Sciences/.test(a) && isMKFMHS(p)) { return false; }
    if (ok && /\(Nursing\)/.test(a)) { return /Nursing/.test(p.name); }
    return ok;
  }
  function fitsStudentType(r, type) {
    return !type || r.citizenship === "unspecified" ||
      (type === "Local" ? r.citizenship === "Malaysian" : r.citizenship === "International");
  }
  function isTopGradeRule(r) { return /A\+ and A only/.test(r.metric || ""); }
  // The result a rule is checked against: the number of A+ / A for an "A+ and A only" rule
  // (null when unknown), otherwise the student's result
  function ruleValue(r, profile) {
    if (!isTopGradeRule(r)) { return profile.result; }
    return (profile.topResult === null || profile.topResult === undefined) ? null : profile.topResult;
  }
  // UTAR alumni rebate given automatically (postgraduate: RM500 Malaysian, RM2,000 international)
  function isAlumniRule(r) {
    return r.qualification === "UTAR alumni" && r.awardType === "fixed_rm" && r.awardValue !== null && r.autoAwarded !== false;
  }
  // How a student gets an option that is not in the total
  function howToGet(r) {
    if (isTopGradeRule(r)) { return topGradeHow(r); }
    if (isAlumniRule(r)) { return "If you graduated from UTAR (" + (r.application || "deducted automatically") + ")"; }
    return r.application || "Application needed";
  }
  // What a student needs for an "A+ and A only" rule that could not be checked
  function topGradeHow(r) {
    return "If at least " + r.minValue + " of your As are A+ or A (give your grades to check)";
  }
  ScholarshipMatcher.appliesToProgramme = appliesToProgramme;
  ScholarshipMatcher.fitsStudentType = fitsStudentType;

  // Step 1, filter: only percentage scholarships given automatically on admission are counted
  ScholarshipMatcher.prototype.filterEligible = function (programme, profile) {
    var q = profile.qualification;
    return this.scholarships.filter(function (r) {
      if (r.qualification !== q || r.awardType !== "percent_tuition" || r.awardValue === null) { return false; }
      if (r.autoAwarded === false || !appliesToProgramme(r, programme) || !fitsStudentType(r, profile.studentType)) { return false; }
      // "A+ and A only" is checked against the number of A+ / A. Without a grade breakdown it cannot be
      // checked, so it is listed as an option instead.
      var value = ruleValue(r, profile);
      if (value === null) { return false; }
      if (r.minValue !== null && value < r.minValue) { return false; }
      if (r.maxValue !== null && value > r.maxValue) { return false; }
      // Income limit: skip the rule if even the lowest income of the band is over the limit
      if (r.incomeCapRm !== null && INCOME_LOWER[profile.incomeBand] > r.incomeCapRm) { return false; }
      return true;
    });
  };
  // Step 2, score: w1 x match + w2 x (award / 100). Match is 1 at the rule's minimum and falls to 0 at the best result.
  ScholarshipMatcher.prototype.score = function (rule, profile) {
    var best = BEST[profile.qualification];
    var min = rule.minValue === null ? 0 : rule.minValue;
    var match = best > min ? 1 - (ruleValue(rule, profile) - min) / (best - min) : 1;
    match = Math.max(0, Math.min(1, match));
    return { rule: rule, match: match, score: this.w1 * match + this.w2 * (rule.awardValue / 100) };
  };
  // Step 3, rank: highest score first, a tie goes to the larger award
  ScholarshipMatcher.prototype.rank = function (scored) {
    return scored.slice().sort(function (a, b) { return b.score - a.score || b.rule.awardValue - a.rule.awardValue; });
  };
  ScholarshipMatcher.prototype.match = function (programme, profile) {
    var self = this;
    return this.rank(this.filterEligible(programme, profile).map(function (r) { return self.score(r, profile); }));
  };
  // Scholarships the student may also apply for (not guaranteed, so not in the total)
  ScholarshipMatcher.prototype.otherOptions = function (programme, profile) {
    var seen = {}, out = [], q = profile.qualification, result = profile.result;
    this.scholarships.forEach(function (r) {
      if (r.qualification === "family_link" || !appliesToProgramme(r, programme) || !fitsStudentType(r, profile.studentType)) { return; }
      var forThisResult = r.qualification === q && (r.minValue === null || result >= r.minValue) && (r.maxValue === null || result <= r.maxValue);
      var applyOnly = r.autoAwarded === false && (r.qualification === "Any" || forThisResult);
      // An "A+ and A only" rule is listed only when the grades were not given, so it could not be checked
      var gradeOnly = r.autoAwarded !== false && forThisResult && isTopGradeRule(r) && ruleValue(r, profile) === null;
      // A UTAR alumni rebate is shown as an option to a student who did not say they graduated from UTAR
      var alumniOnly = isAlumniRule(r) && !profile.alumni;
      if (!(applyOnly || gradeOnly || alumniOnly) || /details are not published/.test(r.conditions || "")) { return; }
      var key = r.name.replace(/ \d+%$/, "");
      if (seen[key]) { return; }
      seen[key] = true;
      out.push(r);
    });
    return out;
  };

  // ---- CostEstimator (innovation) ----
  function CostEstimator(scholarships) { this.scholarships = scholarships; }
  // Scholarship value = percent x (programme fee - fixed fees). Fixed fees are not covered by a scholarship.
  CostEstimator.prototype.scholarshipValue = function (fee, fixedFees, percent) {
    return round2((percent / 100) * (fee - (fixedFees || 0)));
  };
  // Total cost = programme fee - scholarship value - family grant (never below zero)
  CostEstimator.prototype.totalCost = function (fee, scholarshipValue, grant) {
    return round2(Math.max(0, fee - scholarshipValue - (grant || 0)));
  };
  // Study Grant (Malaysian) or Fee Rebate for Sibling / Parent Alumni (international): a fixed RM amount
  CostEstimator.prototype.familyGrantRule = function (programme, type) {
    return this.scholarships.find(function (r) {
      return r.qualification === "family_link" && r.awardType === "fixed_rm" && r.awardValue !== null &&
        appliesToProgramme(r, programme) && r.citizenship === (type === "Local" ? "Malaysian" : "International");
    }) || null;
  };
  // UTAR alumni rebate for this programme and student type (postgraduate), or null
  CostEstimator.prototype.alumniRule = function (programme, type) {
    return this.scholarships.find(function (r) {
      return isAlumniRule(r) && appliesToProgramme(r, programme) && r.citizenship === (type === "Local" ? "Malaysian" : "International");
    }) || null;
  };
  CostEstimator.prototype.estimate = function (programme, profile, ranked) {
    var type = profile.studentType;
    var fee = type === "Local" ? programme.totalFeeLocalRm : programme.totalFeeIntl;
    var hasFee = fee !== null && fee !== undefined;
    var best = ranked.length ? ranked[0] : null;
    var value = (best && hasFee) ? this.scholarshipValue(fee, programme.fixedFeesRm, best.rule.awardValue) : 0;
    var grantRule = this.familyGrantRule(programme, type);
    var grant = (profile.familyLink && grantRule) ? grantRule.awardValue : 0;
    var alumniRule = this.alumniRule(programme, type);
    var alumniRebate = (profile.alumni && alumniRule) ? alumniRule.awardValue : 0;
    return {
      fee: hasFee ? fee : null,
      currency: type === "Local" ? "RM" : (programme.intlCurrency || "RM"),
      best: best,
      scholarshipValue: value,
      grantRule: grantRule,
      grant: grant,
      alumniRule: alumniRule,
      alumniRebate: alumniRebate,
      // Fixed RM amounts (family grant, alumni rebate) come off the total after the scholarship
      total: hasFee ? this.totalCost(fee, value, grant + alumniRebate) : null
    };
  };

  // ---- Cost per year and per trimester (estimate) ----
  // UTAR has 3 trimesters a year: two long ones (up to 20 credit hours) and one short one (up to 10).
  // So a long trimester is about 2/5 of a year's fees and a short trimester about 1/5.
  // UTAR charges by credit hour, so the real bill for each trimester can differ.
  var TRIMESTER_NOTE = "Per year and per trimester amounts are averages (total / years). UTAR has two long trimesters and one short trimester a year and charges by credit hour, so each bill can differ.";
  function perPeriod(amount, years) {
    if (amount === null || amount === undefined || !years) { return null; }
    var perYear = amount / years;
    return { perYear: round2(perYear), longTrimester: round2(perYear * 2 / 5), shortTrimester: round2(perYear / 5) };
  }

  // ---- The module: puts the classes together ----
  function create(shared, options) {
    options = options || {};
    var repo = new DataRepository(shared);
    var matcher = new ScholarshipMatcher(repo.loadScholarships(), options.weights || WEIGHTS);
    var estimator = new CostEstimator(repo.loadScholarships());

    // For pages in this prototype: works on the data objects, no checks (the page checks the fields itself)
    function estimateRaw(programme, profile) {
      var ranked = matcher.match(programme, profile);
      var cost = estimator.estimate(programme, profile, ranked);
      cost.matches = ranked;
      cost.others = matcher.otherOptions(programme, profile);
      cost.feePeriod = perPeriod(cost.fee, programme.durationYears);
      cost.totalPeriod = perPeriod(cost.total, programme.durationYears);
      return cost;
    }

    // For other modules and interfaces: plain input in, plain JSON out
    function estimate(input) {
      var profile = new StudentProfile(input);
      var check = profile.validate(repo);
      if (!check.ok) { return { ok: false, errors: check.errors }; }
      var p = profile.programme;
      var e = estimateRaw(p, profile);
      var notes = [FEE_NOTE, TRIMESTER_NOTE];
      if (profile.studentType === "International" && p.feeNote) { notes.push(p.feeNote.split("; Fixed fees")[0] + "."); }
      if (e.fee === null) { notes.unshift("The " + profile.studentType.toLowerCase() + " fee of this programme is not in the data, so the cost cannot be worked out."); }
      if (p.level === "Postgraduate") { notes.push(POSTGRAD_NOTE); }
      return {
        ok: true,
        programme: { programmeId: p.programmeId, name: p.name, level: p.level, category: p.category || null },
        profile: { studentType: profile.studentType, qualification: profile.qualification, result: profile.result,
                   grades: profile.gradeText === null ? null : profile.grades, gradeText: profile.gradeText,
                   incomeBand: profile.incomeBand, familyLink: profile.familyLink, utarAlumni: profile.alumni },
        currency: e.currency,
        programmeFee: e.fee,
        fixedFees: p.fixedFeesRm,
        ranked: e.matches.map(function (m, i) {
          return { rank: i + 1, ruleId: m.rule.ruleId, name: m.rule.name, awardPercent: m.rule.awardValue,
                   match: round2(m.match), score: round2(m.score) };
        }),
        bestScholarship: e.best ? { ruleId: e.best.rule.ruleId, name: e.best.rule.name, awardPercent: e.best.rule.awardValue } : null,
        scholarshipValue: e.scholarshipValue,
        familyGrant: e.grant > 0 ? { ruleId: e.grantRule.ruleId, name: e.grantRule.name, value: e.grant } : null,
        alumniRebate: e.alumniRebate > 0 ? { ruleId: e.alumniRule.ruleId, name: e.alumniRule.name, value: e.alumniRebate } : null,
        totalCost: e.total,
        durationYears: p.durationYears,
        feePerYear: e.feePeriod ? e.feePeriod.perYear : null,
        totalCostPerYear: e.totalPeriod ? e.totalPeriod.perYear : null,
        totalCostPerTrimester: e.totalPeriod ? { long: e.totalPeriod.longTrimester, short: e.totalPeriod.shortTrimester } : null,
        otherOptions: e.others.map(function (r) {
          return { ruleId: r.ruleId, name: r.name.replace(/ \d+%$/, ""), howToGet: howToGet(r) };
        }),
        weights: { w1: matcher.w1, w2: matcher.w2 },
        notes: notes
      };
    }

    return {
      repository: repo, matcher: matcher, estimator: estimator,
      estimate: estimate, estimateRaw: estimateRaw,
      entryProblem: entryProblem, incomeBand: incomeBand, gradeSummary: gradeSummary
    };
  }

  root.Module3 = {
    create: create,
    QUALIFICATIONS: QUALIFICATIONS, ENTRY_LEVEL: ENTRY_LEVEL, BEST: BEST, WEIGHTS: WEIGHTS, INCOME_BANDS: INCOME_BANDS,
    perPeriod: perPeriod, TRIMESTER_NOTE: TRIMESTER_NOTE,
    gradeSummary: gradeSummary, topGradeHow: topGradeHow, howToGet: howToGet, POSTGRAD_NOTE: POSTGRAD_NOTE,
    DataRepository: DataRepository, StudentProfile: StudentProfile, ScholarshipMatcher: ScholarshipMatcher, CostEstimator: CostEstimator
  };
})(typeof window !== "undefined" ? window : this);
