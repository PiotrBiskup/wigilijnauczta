window.PEOPLE = ['Inga', 'Krystian', 'Julian', 'Gosia', 'Paweł', 'Ela', 'Tomek', 'Stefan', 'Anita', 'Oskar', 'Piotr', 'Michał', 'Emilia', 'Hubert', 'Ania', 'Asia'];
window.ME = 'Piotr';

window.CATS = [
  { id: 'przystawki', label: 'Przystawki i zakąski', hint: 'Śledzie, jajka faszerowane' },
  { id: 'zupy', label: 'Zupy', hint: 'Barszcz, grzybowa' },
  { id: 'pierogi', label: 'Pierogi i uszka', hint: 'Z kapustą i grzybami, uszka' },
  { id: 'ryby', label: 'Ryby', hint: 'Karp, ryba po grecku' },
  { id: 'dodatki', label: 'Dodatki', hint: 'Kapusta z grochem, ziemniaki' },
  { id: 'salatki', label: 'Sałatki', hint: 'Jarzynowa, śledziowa' },
  { id: 'sosy', label: 'Sosy', hint: 'Chrzanowy, grzybowy' },
  { id: 'warzywa', label: 'Warzywa', hint: 'Pieczone, ćwikła' },
  { id: 'pieczywo', label: 'Pieczywo', hint: 'Chleb, chałka, opłatek' },
  { id: 'desery', label: 'Desery', hint: 'Makowiec, sernik, kutia' },
  { id: 'napoje', label: 'Napoje', hint: 'Kompot z suszu, wino' },
  { id: 'inne', label: 'Inne', hint: 'Świece, sianko, dekoracje' },
];

window.DISHES_FULL = [
  { id: 'd1', cat: 'przystawki', name: 'Śledzie w oleju', cook: 'Ela', qty: '0,9 l', eat: 11, status: 'ok' },
  { id: 'd2', cat: 'przystawki', name: 'Jajka faszerowane', cook: 'Tomek', qty: '16 szt.', eat: 13, status: 'low', note: 'brakuje ok. 10 szt.' },
  { id: 'd3', cat: 'zupy', name: 'Barszcz czerwony', cook: 'Gosia', qty: '5 l', eat: 15, status: 'ok' },
  { id: 'd4', cat: 'zupy', name: 'Zupa grzybowa', cook: 'Paweł', qty: '3 l', eat: 12, status: 'low', note: 'brakuje ok. 0,6 l' },
  { id: 'd5', cat: 'pierogi', name: 'Uszka z grzybami', cook: 'Gosia', qty: '120 szt.', eat: 15, status: 'plenty' },
  { id: 'd6', cat: 'pierogi', name: 'Pierogi z kapustą i grzybami', cook: 'Inga', qty: '80 szt.', eat: 14, status: 'ok' },
  { id: 'd7', cat: 'ryby', name: 'Karp smażony', cook: 'Krystian', qty: '2,5 kg', eat: 12, status: 'ok' },
  { id: 'd8', cat: 'ryby', name: 'Ryba po grecku', cook: 'Anita', qty: '2 blachy', eat: 14, status: 'plenty' },
  { id: 'd9', cat: 'dodatki', name: 'Kapusta z grochem', cook: 'Stefan', qty: '2 kg', eat: 9, status: 'ok' },
  { id: 'd10', cat: 'dodatki', name: 'Ziemniaki z koperkiem', cook: 'Emilia', qty: '3 kg', eat: 13, status: 'ok' },
  { id: 'd11', cat: 'salatki', name: 'Sałatka jarzynowa', cook: 'Emilia', qty: '3 kg', eat: 16, status: 'ok' },
  { id: 'd12', cat: 'pieczywo', name: 'Chałka', cook: 'Hubert', qty: '2 szt.', eat: 10, status: 'ok' },
  { id: 'd13', cat: 'pieczywo', name: 'Opłatek', cook: 'Hubert', qty: '2 op.', eat: 16, status: 'ok' },
  { id: 'd14', cat: 'desery', name: 'Makowiec', cook: 'Ania', qty: '2 szt.', eat: 14, status: 'ok' },
  { id: 'd15', cat: 'desery', name: 'Sernik', cook: 'Asia', qty: '1 blacha', eat: 15, status: 'ok' },
  { id: 'd16', cat: 'desery', name: 'Kutia', cook: 'Michał', qty: '1,5 kg', eat: 8, status: 'plenty' },
  { id: 'd17', cat: 'napoje', name: 'Kompot z suszu', cook: 'Julian', qty: '6 l', eat: 14, status: 'ok' },
  { id: 'd18', cat: 'napoje', name: 'Wino czerwone', cook: 'Oskar', qty: '6 butelek', eat: 12, status: 'ok' },
  { id: 'd19', cat: 'inne', name: 'Świece i sianko', cook: 'Piotr', qty: 'komplet', eat: 0, status: 'none' },
];

window.DISHES_EMPTY = [
  { id: 'd3', cat: 'zupy', name: 'Barszcz czerwony', cook: 'Gosia', qty: '5 l', eat: 6, status: 'ok' },
  { id: 'd7', cat: 'ryby', name: 'Karp smażony', cook: 'Krystian', qty: '2,5 kg', eat: 5, status: 'ok' },
  { id: 'd14', cat: 'desery', name: 'Makowiec', cook: 'Ania', qty: '2 szt.', eat: 6, status: 'ok' },
];
