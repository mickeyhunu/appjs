const db = require('../config/db');

function isValidStoreNo(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

function isValidRoomNo(value) {
  return typeof value === 'string' && /^(\d{3}|V[123])$/.test(value);
}

function isValidName(value) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 20;
}

exports.getLive = async (req, res) => {
  const { storeNo, roomNo } = req.params;

  if (!isValidStoreNo(storeNo)) {
    return res.status(400).json({ error: '유효한 storeNo가 필요합니다.' });
  }

  if (!isValidRoomNo(roomNo)) {
    return res.status(400).json({ error: 'roomNo는 3자리 숫자 또는 V1~V3 형식이어야 합니다.' });
  }

  try {
    const [rows] = await db.query(
      `SELECT storeNo, roomNo, salerName, waiterName, createdAt
       FROM INFO_LIVE
       WHERE storeNo = ? AND roomNo = ?
       LIMIT 1`,
      [Number(storeNo), roomNo]
    );

    const row = Array.isArray(rows) ? rows[0] : rows;

    if (!row) {
      return res.status(404).json({ error: '해당 storeNo/roomNo 데이터가 존재하지 않습니다.' });
    }

    return res.status(200).json({
      success: true,
      data: {
        storeNo: row.storeNo,
        roomNo: row.roomNo,
        salerName: row.salerName,
        waiterName: row.waiterName,
        createdAt: row.createdAt
      }
    });
  } catch (error) {
    console.error('[ERROR] getLive:', error);
    return res.status(500).json({ error: 'INFO_LIVE 조회 중 오류가 발생했습니다.' });
  }
};

exports.upsertLive = async (req, res) => {
  const { storeNo } = req.params;
  const { roomNo, salerName, waiterName } = req.body || {};

  if (!isValidStoreNo(storeNo)) {
    return res.status(400).json({ error: '유효한 storeNo가 필요합니다.' });
  }

  if (!isValidRoomNo(roomNo)) {
    return res.status(400).json({ error: 'roomNo는 3자리 숫자 또는 V1~V3 형식이어야 합니다.' });
  }

  if (!isValidName(salerName) || !isValidName(waiterName)) {
    return res.status(400).json({ error: 'salerName, waiterName은 1~20자의 문자열이어야 합니다.' });
  }

  try {
    await db.execute(
      `INSERT INTO INFO_LIVE (storeNo, roomNo, salerName, waiterName, createdAt)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE
         salerName = VALUES(salerName),
         waiterName = VALUES(waiterName),
         createdAt = CURRENT_TIMESTAMP`,
      [Number(storeNo), roomNo, salerName.trim(), waiterName.trim()]
    );

    return res.status(200).json({
      success: true,
      message: 'INFO_LIVE 데이터가 저장되었습니다.',
      data: {
        storeNo: Number(storeNo),
        roomNo,
        salerName: salerName.trim(),
        waiterName: waiterName.trim()
      }
    });
  } catch (error) {
    console.error('[ERROR] upsertLive:', error);
    return res.status(500).json({ error: 'INFO_LIVE 저장 중 오류가 발생했습니다.' });
  }
};

// ✅ PUT /api/info-live/:storeNo/:roomNo/waiter
// 가게번호 + 방번호로 먼저 조회하고, 방이 있으면 waiterName만 변경
exports.updateWaiter = async (req, res) => {
  const { storeNo, roomNo } = req.params;
  const { waiterName } = req.body || {};

  if (!isValidStoreNo(storeNo)) {
    return res.status(400).json({ error: '유효한 storeNo가 필요합니다.' });
  }

  if (!isValidRoomNo(roomNo)) {
    return res.status(400).json({ error: 'roomNo는 3자리 숫자 또는 V1~V3 형식이어야 합니다.' });
  }

  if (!isValidName(waiterName)) {
    return res.status(400).json({ error: 'waiterName은 1~20자의 문자열이어야 합니다.' });
  }

  try {
    const [rows] = await db.query(
      `SELECT storeNo, roomNo, salerName
       FROM INFO_LIVE
       WHERE storeNo = ? AND roomNo = ?
       LIMIT 1`,
      [Number(storeNo), roomNo]
    );

    const row = Array.isArray(rows) ? rows[0] : rows;

    if (!row) {
      return res.status(404).json({ error: '해당 storeNo/roomNo 데이터가 존재하지 않습니다.' });
    }

    await db.execute(
      `UPDATE INFO_LIVE
       SET waiterName = ?, createdAt = CURRENT_TIMESTAMP
       WHERE storeNo = ? AND roomNo = ?`,
      [waiterName.trim(), Number(storeNo), roomNo]
    );

    return res.status(200).json({
      success: true,
      message: 'waiterName이 변경되었습니다.',
      data: {
        storeNo: Number(storeNo),
        roomNo,
        salerName: row.salerName,
        waiterName: waiterName.trim()
      }
    });
  } catch (error) {
    console.error('[ERROR] updateWaiter:', error);
    return res.status(500).json({ error: 'INFO_LIVE waiterName 변경 중 오류가 발생했습니다.' });
  }
};