/* Gratis-Dreh: nach jeder bestätigten Anmeldung FREI um 1 senken */
{
const $ = s => document.querySelector(s), {min, mailOk} = ORYX;
const TOTAL = 20, FREI = 20, full = FREI <= 0;
$('#gNum').textContent = FREI; $('#gSlots').innerHTML = Array.from({length: TOTAL}, (_, i) => `<i${i < FREI ? '' : ' class="t"'}></i>`).join('');
if (full) { $('#gNote').dataset.t = 'gFull'; $('#gform .send').dataset.t = 'gWait'; }
ORYX.form($('#gform'), [['g-shop', 'ge-shop', min(1), 'geShop'], ['g-adr', 'ge-adr', min(3), 'geAdr'], ['g-name', 'ge-name', min(1), 'eName'], ['g-mail', 'ge-mail', mailOk, 'eMail']], d => { const tag = full ? 'WARTELISTE GRATIS-DREH' : 'GRATIS-DREH'; return {
  payload: {Aktion: tag, Art: d.art, Geschaeft: d.geschaeft, Adresse: d.adresse, Wunsch: d.wunsch || '-', Drehzeit: d.zeit, Name: d.name, Telefon: d.telefon || '-', Mail: d.email, Instagram: d.instagram || '-', Sprache: ORYX.lang.toUpperCase(), _subject: `${tag}: ${d.geschaeft} (${d.art})`, _template: 'table', _replyto: d.email},
  message: `${tag}\nArt: ${d.art}\nAdresse: ${d.adresse}\nWunsch: ${d.wunsch || '-'}\nDrehzeit: ${d.zeit}\nInstagram: ${d.instagram || '-'}\nTelefon: ${d.telefon || '-'}`, mark: full ? ' [WARTE]' : ' [GRATIS]'}; }, () => full ? 'gWait' : 'gSend', 'gOkName');

}
