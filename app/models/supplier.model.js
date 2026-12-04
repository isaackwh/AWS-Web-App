
const mysql = require("mysql2");

let dbConfig;

// constructor
const Supplier = function (supplier) {
    this.id = supplier.id;
    this.name = supplier.name;
    this.address = supplier.address;
    this.city = supplier.city;
    this.state = supplier.state;
    this.email = supplier.email;
    this.phone = supplier.phone;
};

// Initialize database configuration
Supplier.initialize = (config) => {
    dbConfig = config;
};

// Connect to RDS
Supplier.dbConnect = () => {
    if (!dbConfig) {
        throw new Error("Database configuration has not been initialized.");
    }

    const connection = mysql.createConnection({
        host: dbConfig.APP_DB_HOST,
        user: dbConfig.APP_DB_USER,
        password: dbConfig.APP_DB_PASSWORD,
        database: dbConfig.APP_DB_NAME,
        port: dbConfig.APP_DB_PORT || 3306
    });

    connection.connect(error => {
        if (error) {
            console.error("Error connecting to Db:", error);
        }
    });

    return connection;
};


Supplier.create = (newSupplier, result) => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("INSERT INTO students SET ?", newSupplier, (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        console.log("created supplier: ", {id: res.insertId, ...newSupplier});
        result(null, {id: res.insertId, ...newSupplier});
    });
};

Supplier.count = result => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("SELECT COUNT(*) AS total FROM students", (err, res) => {
        dbConn.end();
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, res[0].total);
    });
};

Supplier.getPage = (limit, offset, result) => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("SELECT * FROM students ORDER BY id LIMIT ? OFFSET ?", [limit, offset], (err, res) => {
        dbConn.end();
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, res);
    });
};


Supplier.getAll = result => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("SELECT * FROM students", (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        console.log("Students: ", res);
        result(null, res);
    });
};

Supplier.findById = (supplierId, result) => {
    const dbConn = Supplier.dbConnect();

    dbConn.query(
        "SELECT * FROM students WHERE id = ?",
        [supplierId],
        (err, res) => {
            dbConn.end();

            if (err) {
                result(err, null);
                return;
            }

            if (res.length) {
                result(null, res[0]);
                return;
            }

            result({ kind: "not_found" }, null);
        }
    );
};

Supplier.updateById = (id, supplier, result) => {
    const dbConn = Supplier.dbConnect();
    dbConn.query(
        "UPDATE students SET name = ?, city = ?, address = ?, email = ?, phone = ?, state = ? WHERE id = ?",
        [supplier.name, supplier.city, supplier.address, supplier.email, supplier.phone, supplier.state, id],
        (err, res) => {
            if (err) {
                console.log("error: ", err);
                result(err, null);
                return;
            }
            if (res.affectedRows === 0) {
                result({kind: "not_found"}, null);
                return;
            }
            console.log("updated supplier: ", {id: id, ...supplier});
            result(null, {id: id, ...supplier});
        }
    );
};

Supplier.delete = (id, result) => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("DELETE FROM students WHERE id = ?", id, (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        if (res.affectedRows === 0) {
            result({kind: "not_found"}, null);
            return;
        }
        console.log("deleted student with id: ", id);
        result(null, res);
    });
};

Supplier.removeAll = result => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("DELETE FROM students", (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        console.log(`deleted ${res.affectedRows} students`);
        result(null, res);
    });
};

Supplier.removeMany = (ids, result) => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("DELETE FROM students WHERE id IN (?)", [ids], (err, res) => {
        dbConn.end();
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        console.log(`deleted ${res.affectedRows} students`);
        result(null, res);
    });
};

Supplier.exportAll = result => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("SELECT name, address, city, state, email, phone FROM students ORDER BY id", (err, res) => {
        dbConn.end();
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, res);
    });
};

// rows is an array of [name, address, city, state, email, phone] arrays
Supplier.createMany = (rows, result) => {
    const dbConn = Supplier.dbConnect();
    dbConn.query("INSERT INTO students (name, address, city, state, email, phone) VALUES ?", [rows], (err, res) => {
        dbConn.end();
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        console.log(`imported ${res.affectedRows} students`);
        result(null, res);
    });
};

module.exports = Supplier;
