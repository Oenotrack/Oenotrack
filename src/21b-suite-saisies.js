/* ============ SUITE D'UNE SAISIE : OPÉRATIONS DÉJÀ ENREGISTRÉES QUI MANQUERAIENT DE VIN (1.0.0-beta.2) ============
   Choix de l'exploitation : demander confirmation, jamais refuser. Une saisie faite après coup, une correction ou une suppression peut
   retirer à une opération enregistrée ensuite une part de son vin, de sa liqueur ou de ses flacons. Le rejeu note ce qui manque à chaque
   opération (R.manques, 20-engine, jamais gardé) ; on compare l'état d'avant à l'état final de toute la saisie : les étapes intermédiaires
   d'une saisie groupée ne comptent pas. La question est posée en un seul endroit de l'interface (act, 90-app ; fenêtre de 44d). */
const suiteEcart = (M, u) => (M && M[u] ? M[u].voulu - M[u].pris : 0);
const suiteTolerance = (u, voulu) => (u === 'L' ? Math.min(VOL_TOLERANCE_L, Math.max(0.02, num(voulu) * 0.05)) : 1e-6);
function suiteTexte(u, x) {
  if (u === 'L') return x.pris > 0.005 ? `${fmtL(x.voulu)} prévus, il n’en resterait que ${fmtL(x.pris)}` : `${fmtL(x.voulu)} prévus, il ne resterait rien`;
  if (u === 'fl') return x.pris > 0 ? `${fmt(x.voulu)} flacons prévus, il n’en resterait que ${fmt(x.pris)}` : `${fmt(x.voulu)} flacons prévus, il ne resterait rien`;
  return 'sa cuve serait vide à cette date';
}
// opérations présentes dans les deux bases à qui il manque quelque chose de plus dans la seconde : [{ id, type, date, seq, nom, msg, manque, voulu, pris }]
// (une opération dont on vient de changer les volumes est contrôlée à part, sous son champ : 21-volumes)
function suiteCompare(avant, Ravant, apres, Rapres) {
  const ids = Object.keys((Rapres && Rapres.manques) || {}); if (!ids.length) return []; const Ma = (Ravant && Ravant.manques) || {}; const out = [];
  ids.forEach((id) => {
    const M = Rapres.manques[id]; const u = ['L', 'fl', 'cuve'].find((k) => M[k] && suiteEcart(M, k) - suiteEcart(Ma[id], k) > suiteTolerance(k, M[k].voulu)); if (!u) return;
    const a = (avant.ops || []).find((o) => o && o.id === id); const o = a && (apres.ops || []).find((x) => x && x.id === id); if (!o || volEmpreinte(a) !== volEmpreinte(o)) return;
    out.push({ id, type: o.type, date: o.date, seq: o.seq, nom: opNom(o), msg: suiteTexte(u, M[u]), manque: u, voulu: M[u].voulu, pris: M[u].pris });
  });
  return out.sort(byDate);
}
const suiteManques = (avant, apres) => suiteCompare(avant, getR(avant), apres, getR(apres));
// une opération qui ne déplace rien, ou après laquelle rien n'est enregistré, ne peut rien retirer aux autres : pas de second rejeu
function suiteAControler(db, op, old) {
  if ((!op || opSansVolume(op)) && (!old || opSansVolume(old))) return false;
  const d = old && old.date < op.date ? old.date : op.date; const s = Math.min(num(op.seq), old ? num(old.seq) : Infinity);
  return (db.ops || []).some((o) => o && o.id !== op.id && (o.date > d || (o.date === d && num(o.seq) > s)));
}
// contrôle de toute une saisie → null, ou refus provisoire à confirmer ; accord : identifiants des opérations déjà montrées et acceptées
function suiteControle(avant, apres, accord) {
  const D = suiteManques(avant, apres); if (!D.length || D.every((x) => (accord || []).includes(x.id))) return null;
  return fail('Rien n’est encore enregistré : confirmez, ou corrigez la saisie.', { confirmer: true, dependants: D });
}
