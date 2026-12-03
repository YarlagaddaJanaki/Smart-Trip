const db = require("../config/db");

const saveTrip = async (tripData) => {
    const sql = `
        INSERT INTO saved_trips
        (user_id, place, district, state, people, days, budget, travel_style, itinerary)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
    `;

    const result = await db.query(sql, [
        tripData.user_id,
        tripData.place,
        tripData.district,
        tripData.state,
        tripData.people,
        tripData.days,
        tripData.budget,
        tripData.travel_style,
        tripData.itinerary
    ]);

    return result.rows[0];
};

const getSavedTrips = async (userId) => {
    const sql = `
        SELECT id, place, district, state, people, days, budget,
               travel_style, created_at
        FROM saved_trips
        WHERE user_id = $1
        ORDER BY created_at DESC
    `;

    const result = await db.query(sql, [userId]);
    return result.rows;
};

const getTripById = async (tripId, userId) => {
    const sql = `
        SELECT *
        FROM saved_trips
        WHERE id = $1 AND user_id = $2
    `;

    const result = await db.query(sql, [tripId, userId]);
    return result.rows;
};

module.exports = {
    saveTrip,
    getSavedTrips,
    getTripById
};