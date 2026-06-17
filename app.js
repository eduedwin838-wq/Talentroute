const express = require("express");
const mysql = require("mysql2");

const dbconnection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Eduedwin@74",
  database: "talentroute",
});

dbconnection.connect((err) => {
  if (err) {
    console.error("Error connecting to the MySQL database:", err);
    return;
  }
  console.log("Connected to the talent database");
});

const app = express();

// --- FIXED: ADDED MIDDLEWARE FOR FORM DATA ---
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // Good practice to have if you ever use fetch/axios

app.use(express.static("public"));

app.get("/", (req, res) => {
  res.render("index.ejs");
});

app.get("/opportunities", (req, res) => {
  dbconnection.query("SELECT * FROM opportunities", (err, opportunities) => {
    if (err) {
      console.error("Error fetching opportunities:", err);
      res
        .status(500)
        .send("Error fetching opportunities from the MySQL database");
      return;
    }
    console.log("Opportunities fetched successfully:", opportunities);
    res.render("opportunities.ejs", { opportunities });
  });
});

app.get("/opportunities-reg", (req, res) => {
  res.render("opportunitiesreg.ejs");
});

app.post("/opportunities-reg", (req, res) => {
  console.log(req.body);
  const {
    title,
    description,
    location,
    university,
    requirements, // Fixed the typo down in the query arrays
    application_link,
  } = req.body;

  // --- FIXED: Use placeholders (?) to prevent SQL errors with special characters ---
  const insertOpportunity = `INSERT INTO opportunities (title, description, location, university, requirements, application_link) VALUES (?, ?, ?, ?, ?, ?)`;

  dbconnection.query(
    insertOpportunity,
    [title, description, location, university, requirements, application_link],
    (err, result) => {
      if (err) {
        return res.status(500).send("Error registering opportunity: " + err);
      }
      res.redirect("/opportunities");
    },
  );
});

app.get("/talents", (req, res) => {
  dbconnection.query("SELECT * FROM talents", (err, talents) => {
    if (err) {
      console.error("Error fetching talents:", err);
      res.status(500).send("Error fetching talents from the MySQL database");
      return;
    }
    console.log("Talents fetched successfully:", talents);
    res.render("talents.ejs", { talents });
  });
});

app.get("/contact", (req, res) => {
  res.render("contact.ejs");
});

app.get("/register-talent", (req, res) => {
  res.render("registertalent.ejs");
});

app.post("/register-talent", (req, res) => {
  console.log(req.body);
  const {
    email,
    fullname,
    sport,
    dob,
    phone,
    education_level,
    highest_achievement,
  } = req.body;

  // --- FIXED: Use placeholders here too ---
  const insertTalent = `INSERT INTO talents (email, fullname, sport, dob, phone, education_level, highest_achievement) VALUES (?, ?, ?, ?, ?, ?, ?)`;

  dbconnection.query(
    insertTalent,
    [email, fullname, sport, dob, phone, education_level, highest_achievement],
    (err, result) => {
      if (err) {
        return res.status(500).send("Error registering talent: " + err);
      }
      res.redirect("/talents");
    },
  );
});

app.post("/talents/:fullname/delete", (req, res) => {
  const fullname = req.params.fullname;

  const deleteTalent = `DELETE FROM talents WHERE fullname = "${fullname}"`;

  dbconnection.query(deleteTalent, (err, result) => {
    if (err) {
      return res.status(500).send("Error deleting talent: " + err);
    }

    console.log("Talent deleted successfully");

    res.redirect("/talents");
  });
});

// Delete individual opportunity entity
app.post("/opportunities/:id/delete", (req, res) => {
  const opportunityId = req.params.id;

  // Parameterized query using '?' to keep it safe from SQL injection
  const deleteOpportunity = `DELETE FROM opportunities WHERE id = ?`;

  dbconnection.query(deleteOpportunity, [opportunityId], (err, result) => {
    if (err) {
      console.error("Error deleting opportunity:", err);
      return res.status(500).send("Error deleting opportunity: " + err);
    }

    console.log("Opportunity deleted successfully");
    // Redirect back to the main opportunities listing page to refresh the view
    res.redirect("/opportunities");
  });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
