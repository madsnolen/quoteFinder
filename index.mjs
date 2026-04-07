import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const conn = mysql.createPool({
    host: "etdq12exrvdjisg6.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "wuu7ljb7ws0rkrjm",
    password: "nqhfkf8hk8elxqyo",
    database: "or3ofeiwephrcepd",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName
               FROM q_authors
               ORDER BY lastName`;

    //create a separate query to get the categories for the dropdown menu
    let categorySQL = `SELECT DISTINCT category
                       FROM q_quotes
                       ORDER BY category`;
    const [rows] = await conn.query(sql);
    //execute the category query and store the results in categories variable
    const [categories] = await conn.query(categorySQL);
    
    res.render('index', { authors: rows, categories: categories });
});

app.get('/searchByKeyword', async (req, res) => {
    let keyword = req.query.keyword;
    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await conn.query(sql, sqlParams);
    res.render("results", {"quotes":rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await conn.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;
    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE category = ?`;
    let sqlParams = [category];
    const [rows] = await conn.query(sql, sqlParams);
    res.render("results", { quotes: rows });
});

app.get('/searchByLikes', async (req, res) => {
    let min = req.query.minLikes;
    let max = req.query.maxLikes;

    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE likes BETWEEN ? AND ?`;
    let sqlParams = [min, max];
    const [rows] = await conn.query(sql, sqlParams);
    res.render("results", { quotes: rows });
});


app.get('/api/author/:id', async (req, res) => {
  let authorId = req.params.id;
  let sql = `SELECT *
            FROM q_authors
            WHERE authorId = ?`;           
  let [rows] = await conn.query(sql, [authorId]);
  res.send(rows)
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await conn.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest


app.listen(3000, ()=>{
    console.log("Express server running")
});