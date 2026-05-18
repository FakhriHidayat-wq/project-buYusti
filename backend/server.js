const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "my-secret-pw",
    database: "dayatstore"
});

db.connect((err) => {
    if (err) throw err;
    console.log("koneksi berhasil");
});

//get products
app.get("/products", (req, res) => {
    db.query("SELECT * FROM products", (err, result) => {
        if (err) return res.send(err);
        res.json(result);
    });
});

//add products
app.post("/products", (req, res) => {
    const{ name, price, stock} = req.body;

    db.query(
        "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)",
        [name, price, stock],
        (err) => {
            if(err) return res.send(err);
            res.send("Produk Berhasil Masuk");
        }
    );
});

//CHECKOUT
app.post("/checkout", (req, res) => {
    const {cart, total} = req.body;
    //save order
    db.query(
        "INSERT INTO orders (total) VALUES (?)",
        [total],
            (err, result) => {
                if(err) return res.send(err);
                const orderId = result.insertId;

                //save items
                cart.forEach(item => {
                    db.query(
                        "INSERT INTO order_items(order_id, product_name, price) VALUES (?, ?, ?)",
                        [orderId, item.name, item.price]
                    );
                });
                res.send("Checkout Success");
            }
    )
})

// REGISTER
app.post("/register", (req, res) => {
    const {name, email, password} = req.body;
    db.query(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        [name, email, password],
        (err) => {
            if(err) return res.send(err);
            res.send("Register Success");
        }
    );
});

// LOGIN
app.post("/login", (req, res) => {
    const {email, password} = req.body;
    db.query(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        [email, password],
        (err, result) => {
            if(err) return res.send(err);
            if(result.length > 0) {
                res.json({
                    success: true,
                    user: result[0]
                })
            } else {
                res.json({
                    success: false
                });
            }
        }
    );
});

//DELETE PRODUCT
app.delete("/products/:id", (req, res) => {
    const {id} = req.params;
    db.query(
        "DELETE FROM products WHERE id = ?",
        [id],
        (err) => {
            if(err) return res.send(err);
            res.send("Produk Berhasil Dihapus");
        }
    );
});

//UPDATE PRODUCT
app.put("/products/:id", (req, res) => {
    const {id} = req.params;
    const {name, price, stock} = req.body;
    db.query(
        "UPDATE products SET name = ?, price = ?, stock = ? WHERE id = ?",
        [name, price, stock, id],
        (err) => {
            if(err) return res.send(err);
            res.send("Produk Berhasil Diupdate");
        }
    );
});

app.listen(5000, () => console.log("Server Running On Port 5000"));