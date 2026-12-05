# MySQL import fix (V2.0.1)

The earlier V2 installer used `accessible` as a column name in `campus_path`. Some MySQL/MariaDB versions treat `ACCESSIBLE` as a reserved keyword, causing phpMyAdmin to stop with SQL error #1064.

The corrected installer uses `is_accessible` instead. The Node.js route query also filters on `is_accessible=1`, so paths marked inaccessible are not considered by the route finder.

For a fresh installation, import `install_all.sql` once. It recreates the `campus_life_module` tables, so back up existing data first. If the previous import stopped with the reported syntax error, re-importing the corrected combined installer is appropriate after backing up any data you need.
