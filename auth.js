/* ============================================================
 AMALY — auth.js
 تكامل Firebase مع باقي التطبيق
 - حفظ الفيدباك في Firestore تلقائياً
 - حفظ نتايج الكويز في Firestore
 - ربط تسجيل الخروج بـ Firebase
 ============================================================ */

/* ── انتظر إن firebase.js يتحمل أولاً ── */
function _waitForFB(cb, tries = 0) {
 if (window.FB) return cb();
 if (tries > 30) return console.warn("amaly: Firebase didn't load");
 setTimeout(() => _waitForFB(cb, tries + 1), 200);
}

_waitForFB(() => {

 /* ====================================================
  1. PATCH الفيدباك — يحفظ في Firestore كمان
 ==================================================== */
 const _origSaveFeedback = window._saveFeedback;
 if (typeof _origSaveFeedback === 'function') {
  window._saveFeedback = function(entry) {
   /* الحفظ المحلي الأصلي */
   _origSaveFeedback(entry);
   /* الحفظ في Firestore */
   const uid = window.FB.currentUser?.uid || null;
   window.FB.saveFeedbackToFirestore(uid, {
    stars: entry.stars || 0,
    type: entry.type || '',
    text: entry.text || '',
    lang: typeof AMALY_LANG !== 'undefined' ? AMALY_LANG : 'ar',
   }).catch(e => console.warn("amaly: feedback Firestore failed", e));
  };
 }

 /* ====================================================
  2. PATCH نتايج الكويز — يحفظ في Firestore كمان
 ==================================================== */
 const _origSaveHistory = window._saveToHistory;
 if (typeof _origSaveHistory === 'function') {
  window._saveToHistory = function(data) {
   /* الحفظ المحلي الأصلي */
   _origSaveHistory(data);
   /* الحفظ في Firestore */
   const uid = window.FB.currentUser?.uid || null;
   if (uid) {
    window.FB.saveQuizResult(uid, {
     type: data.type || 'unknown',
     result: data.result || '',
    }).catch(e => console.warn("amaly: quiz result Firestore failed", e));
   }
  };
 }

 /* ====================================================
  3. تسجيل الخروج — يمسح Firebase session كمان
 ==================================================== */
 const _origLogout = window.logout;
 window.logout = async function() {
  try {
   await window.FB.firebaseLogout();
  } catch (e) {
   console.warn("amaly: Firebase logout failed", e);
  }
  /* استدعي الـ logout الأصلي لو موجود */
  if (typeof _origLogout === 'function') _origLogout();
 };

 console.log("amaly: auth.js ready ✓");
});
