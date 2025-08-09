    // Kode ini dibuat melalui ChatGPT

/**
 * Melakukan LEFT JOIN beberapa tabel berdasarkan kolom key yang sama.
 * Jumlah tabel bisa lebih dari 2 (opsional).
 * Mengembalikan seluruh kolom dari tabel pertama + kolom tambahan dari tabel-tabel berikutnya (tanpa kolom key).
 * Jika tidak ada match di tabel berikutnya, isi 0.
 *
 * @param {Range} firstTable Range tabel pertama (termasuk header).
 * @param {string|number} key Kolom key di semua tabel (nama header atau nomor kolom 1-based).
 * @param {Range} otherTables Range tabel tambahan (opsional, termasuk header).
 * @return {Array} Tabel hasil LEFT JOIN.
 * @customfunction
 */
function leftJoinTables(firstTable, key ,...args/*, ...otherTables */) {
  // Ambil semua argumen
   args = Array.from(arguments);

  // Minimal harus ada 2 argumen (tabel + key)
  if (args.length < 2) {
    throw new Error("Harus ada minimal: tabel pertama dan key kolom.");
  }

  // Ambil tabel pertama
  let resultTable = firstTable;
  const keyCol = key;

  // Loop semua tabel tambahan
  for (let t = 2; t < args.length; t++) {
    const nextTable = args[t];
    resultTable = joinTwoTables(resultTable, keyCol, nextTable, keyCol);
  }

  return resultTable;
}

/**
 * Helper: LEFT JOIN dua tabel
 */
function joinTwoTables(leftTable, leftKey, rightTable, rightKey) {
  const leftHeader = leftTable[0];
  const rightHeader = rightTable[0];
  const leftData = leftTable.slice(1);
  const rightData = rightTable.slice(1);

  // Cari index key kiri
  let leftKeyIndex;
  if (typeof leftKey === "number") {
    leftKeyIndex = leftKey - 1;
  } else {
    leftKeyIndex = leftHeader.indexOf(leftKey);
  }
  if (leftKeyIndex < 0) throw new Error("Kolom key kiri tidak ditemukan.");

  // Cari index key kanan
  let rightKeyIndex;
  if (typeof rightKey === "number") {
    rightKeyIndex = rightKey - 1;
  } else {
    rightKeyIndex = rightHeader.indexOf(rightKey);
  }
  if (rightKeyIndex < 0) throw new Error("Kolom key kanan tidak ditemukan.");

  // Kolom kanan tanpa kolom key
  const rightColsExcludingKey = rightHeader.filter((_, i) => i !== rightKeyIndex);

  // Map data kanan
  const rightMap = {};
  rightData.forEach(row => {
    const key = row[rightKeyIndex];
    if (key !== "" && key !== null && key !== undefined) {
      const rowWithoutKey = row.filter((_, i) => i !== rightKeyIndex);
      rightMap[String(key)] = rowWithoutKey;
    }
  });

  // Gabungkan header
  const newHeader = leftHeader.concat(rightColsExcludingKey);

  // Gabungkan data
  const newRows = leftData.map(row => {
    const key = row[leftKeyIndex];
    const match = rightMap.hasOwnProperty(String(key))
      ? rightMap[String(key)]
      : Array(rightColsExcludingKey.length).fill(0);
    return row.concat(match);
  });

  return [newHeader].concat(newRows);
}
/**
 * Melakukan INNER JOIN beberapa tabel berdasarkan kolom key yang sama.
 * Jumlah tabel bisa lebih dari 2 (opsional).
 * Hanya mengembalikan baris yang key-nya match di semua tabel.
 *
 * @param {Range} firstTable Range tabel pertama (termasuk header).
 * @param {string|number} key Kolom key di semua tabel (nama header atau nomor kolom 1-based).
 * @param {...Range} otherTables Range tabel tambahan (opsional, termasuk header).
 * @return {Array} Tabel hasil INNER JOIN.
 * @customfunction
 */
function innerJoinTables(firstTable, key, ...args) {
  args = Array.from(arguments);
  if (args.length < 2) throw new Error("Minimal: tabel pertama dan key.");

  let resultTable = firstTable;
  const keyCol = key;

  for (let t = 2; t < args.length; t++) {
    resultTable = joinTwoTablesInner(resultTable, keyCol, args[t], keyCol);
  }
  return resultTable;
}

/**
 * Helper: INNER JOIN dua tabel
 */
function joinTwoTablesInner(leftTable, leftKey, rightTable, rightKey) {
  const leftHeader = leftTable[0];
  const rightHeader = rightTable[0];
  const leftData = leftTable.slice(1);
  const rightData = rightTable.slice(1);

  let leftKeyIndex = typeof leftKey === "number" ? leftKey - 1 : leftHeader.indexOf(leftKey);
  if (leftKeyIndex < 0) throw new Error("Kolom key kiri tidak ditemukan.");
  let rightKeyIndex = typeof rightKey === "number" ? rightKey - 1 : rightHeader.indexOf(rightKey);
  if (rightKeyIndex < 0) throw new Error("Kolom key kanan tidak ditemukan.");

  const rightColsExcludingKey = rightHeader.filter((_, i) => i !== rightKeyIndex);

  const rightMap = {};
  rightData.forEach(row => {
    const key = row[rightKeyIndex];
    if (key !== "" && key !== null && key !== undefined) {
      rightMap[String(key)] = row.filter((_, i) => i !== rightKeyIndex);
    }
  });

  const newHeader = leftHeader.concat(rightColsExcludingKey);

  const newRows = leftData
    .filter(row => rightMap.hasOwnProperty(String(row[leftKeyIndex])))
    .map(row => row.concat(rightMap[String(row[leftKeyIndex])] || []));

  return [newHeader].concat(newRows);
}

/**
 * Melakukan CROSS JOIN (Cartesian product) beberapa tabel.
 * Tidak butuh kolom key, menggabungkan semua kombinasi baris antar tabel.
 *
 * @param {Range} firstTable Tabel pertama (termasuk header).
 * @param {...Range} otherTables Tabel tambahan (opsional).
 * @return {Array} Tabel hasil CROSS JOIN.
 * @customfunction
 */
function crossJoinTables(firstTable, ...args) {
  args = Array.from(arguments);
  if (args.length < 1) throw new Error("Minimal: tabel pertama.");

  let resultTable = firstTable;

  for (let t = 1; t < args.length; t++) {
    resultTable = crossTwoTables(resultTable, args[t]);
  }

  return resultTable;
}

/**
 * Helper: CROSS JOIN dua tabel
 */
function crossTwoTables(tableA, tableB) {
  const headerA = tableA[0];
  const headerB = tableB[0];
  const dataA = tableA.slice(1);
  const dataB = tableB.slice(1);

  const newHeader = headerA.concat(headerB);
  const newRows = [];

  dataA.forEach(rowA => {
    dataB.forEach(rowB => {
      newRows.push(rowA.concat(rowB));
    });
  });

  return [newHeader].concat(newRows);
}
