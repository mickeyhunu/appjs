const db = require('../config/db');

exports.updateMessage = async (req, res) => {
  const storeNo = req.params.storeNo; // 여기 수정
  const { choiceMsg, matchRoom, matchPerson, wingRoom } = req.body;

  if (!storeNo) {
    return res.status(400).json({ error: 'storeNo는 필수입니다.' });
  }

  // 들어온 값만 동적으로 SET 쿼리 생성
  const fields = [];
  const values = [];

  if (choiceMsg) {
    fields.push('choiceMsg = ?');
    values.push(choiceMsg);
  }

  if (matchRoom !== undefined) {
    fields.push('matchRoom = ?');
    values.push(matchRoom);
  }

  if (matchPerson !== undefined) {
    fields.push('matchPerson = ?');
    values.push(matchPerson);
  }

  if (wingRoom !== undefined) {
    fields.push('wingRoom = ?');
    values.push(wingRoom);
  }

  if (fields.length === 0) {
    return res.status(400).json({ error: 'choiceMsg, matchRoom, matchPerson, wingRoom 중 하나는 필수입니다.' });
  }

  try {
    values.push(storeNo);
    const [result] = await db.execute(
      `UPDATE INFO_CHOICE SET ${fields.join(', ')}, createdAt = CURRENT_TIMESTAMP WHERE storeNo = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '해당 storeNo의 데이터가 존재하지 않습니다.' });
    }

    res.json({ success: true, message: '메시지가 업데이트되었습니다.' });
  } catch (error) {
    console.error('DB 업데이트 에러:', error);
    res.status(500).json({ error: 'DB 업데이트 중 오류가 발생했습니다.' });
  }
};


exports.getMessage = async (req, res) => {
  const storeNo = req.params.storeNo;

  if (!storeNo) {
    return res.status(400).json({ error: 'storeNo는 필수입니다.' });
  }

  try {
    const [rows] = await db.execute(
      `SELECT storeNo, choiceMsg, matchRoom, matchPerson, wingRoom FROM INFO_CHOICE WHERE storeNo = ?`,
      [storeNo]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: '해당 storeNo의 데이터가 존재하지 않습니다.' });
    }

    res.json({
      success: true,
      data: {
        storeNo: rows[0].storeNo,
        choiceMsg: rows[0].choiceMsg,
        matchRoom: rows[0].matchRoom,
        matchPerson: rows[0].matchPerson,
        wingRoom: rows[0].wingRoom,
      },
    });
  } catch (error) {
    console.error('DB 조회 에러:', error);
    res.status(500).json({ error: 'DB 조회 중 오류가 발생했습니다.' });
  }
};
