
const db = require("../config/db");

// Create a new trip
const createTrip = async (req, res) => {
    try {
        const {
            destination,
            start_date,
            end_date,
            days,
            adults,
            children,
            budget,
            travel_style,
            interests,
            itinerary
        } = req.body;

        const user_id = req.user.id;

        const sql = `
            INSERT INTO trips (
                user_id, destination, start_date, end_date,
                days, adults, children, budget, travel_style,
                interests, itinerary
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
            )
            RETURNING id
        `;

        const result = await db.query(sql, [
            user_id,
            destination,
            start_date,
            end_date,
            days,
            adults,
            children,
            budget,
            travel_style,
            interests,
            itinerary
        ]);

        res.status(201).json({
            success: true,
            message: "Trip created successfully",
            tripId: result.rows[0].id
        });

    } catch (err) {
        console.error("Create Trip Error:", err);

        res.status(500).json({
            success: false,
            message: "Error creating trip"
        });
    }
};

// Get all trips of logged-in user
const getTrips = async (req, res) => {
    try {
        const user_id = req.user.id;

        const result = await db.query(
            `SELECT * FROM trips
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [user_id]
        );

        res.status(200).json({
            success: true,
            count: result.rows.length,
            trips: result.rows
        });

    } catch (err) {
        console.error("Fetch Trips Error:", err);

        res.status(500).json({
            success: false,
            message: "Error fetching trips"
        });
    }
};

// Delete Trip
const deleteTrip = async (req, res) => {
    try {
        const user_id = req.user.id;
        const tripId = req.params.id;

        const result = await db.query(
            `DELETE FROM trips
             WHERE id = $1 AND user_id = $2`,
            [tripId, user_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Trip not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Trip deleted successfully"
        });

    } catch (err) {
        console.error("Delete Trip Error:", err);

        res.status(500).json({
            success: false,
            message: "Error deleting trip"
        });
    }
};

// Get a single trip by ID
const getTripById = async (req, res) => {
    try {
        const user_id = req.user.id;
        const tripId = req.params.id;

        const result = await db.query(
            `SELECT * FROM trips
             WHERE id = $1 AND user_id = $2`,
            [tripId, user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trip not found"
            });
        }

        res.status(200).json({
            success: true,
            trip: result.rows[0]
        });

    } catch (err) {
        console.error("Get Trip Error:", err);

        res.status(500).json({
            success: false,
            message: "Error fetching trip"
        });
    }
};

module.exports = {
    createTrip,
    getTrips,
    getTripById,
    deleteTrip
};
