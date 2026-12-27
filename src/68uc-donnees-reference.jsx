/* ============ PARAMÈTRES › DONNÉES DE RÉFÉRENCE (0.210.0-alpha.1, audit L1-11 et L5-30) ============
   Valeurs de l'année en Champagne (relevées, saisies ou à saisir) et tables apportées par Œnotrack : source, date du relevé, rythme.
   Moteur : 16tc-donnees-reference.js. Consultation seulement : chaque valeur se règle dans son écran (« Ouvrir »). */
const DREF_ETATS = { saisi: ['Saisi par vous', 'ok'], releve: ['Relevé par Œnotrack', 'ok'], asaisir: ['À saisir', 'warn'], inconnu: ['À relever dans la notice', 'warn'] };
function DonneesReferenceView() {
  const { db, uid, secu, setTab } = useApp(); const auj = todayISO(); const E = useMemo(() => drefEtat(db, auj), [db, auj]);
  const lisible = (ou) => !!ou && (ou[0] === 'params' || (moduleActif(db, ou[0]) && (!secu || moduleAutorise(db, uid, ou[0]))));
  const Ouvrir = ({ ou }) => (lisible(ou) ? <Btn size="sm" onClick={() => setTab(ou[0], ou[1], ou[2])} data-dref-ouvrir={ou.join(':')}>Ouvrir</Btn> : null);
  const val = (x) => (x.valeur == null ? '—' : (x.id === 'limite' ? fmtDate(x.valeur) : `${fmt(x.valeur, x.id === 'rebeches' ? 1 : 0)} ${x.unite}`));
  return (
    <div className="space-y-4" data-donnees-reference="">
      <Aide id="donnees-reference" resume="D’où viennent les valeurs apportées par Œnotrack, et de quand elles datent.">
        <span>Œnotrack apporte des listes et des seuils tirés de textes officiels et de catalogues. Ils sont relevés à une date et ne se mettent pas à jour seuls : au-delà du délai indiqué, relisez le texte d’origine avant de vous y fier. Vos propres réglages passent toujours avant ces valeurs.</span>
      </Aide>
      {E.annuelles.length ? <Sec title={`Valeurs de l’année ${E.annee} (Champagne)`} data-dref-annuelles={E.aSaisir}>
        {E.aSaisir ? <div className="mb-3"><Notice tone="warn" title="Valeurs à saisir">Œnotrack ne reprend jamais la valeur d’une autre année : saisissez celles de la notice du Comité Champagne.</Notice></div> : null}
        <Tbl id="donnees-annuelles" perso={false} rows={E.annuelles} cols={[
          { h: 'Valeur', r: (x) => <span data-dref-annuelle={x.id} data-dref-etat={x.etat}>{x.label}</span> }, { h: 'Pour l’année', r: (x) => val(x) },
          { h: 'État', r: (x) => <Chip tone={DREF_ETATS[x.etat][1]}>{DREF_ETATS[x.etat][0]}</Chip> }, { h: '', r: (x) => <Ouvrir ou={x.ou} /> }]} />
      </Sec> : null}
      <p className="help" data-dref-relire={E.aRelire}>{E.aRelire ? `${E.aRelire} donnée(s) de référence à relire : leur relevé a dépassé le délai.` : 'Aucune donnée de référence n’a dépassé son délai.'}</p>
      {DREF_GROUPES.map(([g, label]) => { const L = E.tables.filter((t) => t.groupe === g); return L.length ? (
        <Sec key={g} title={label} data-dref-groupe={g}>
          <Tbl id={`donnees-reference-${g}`} perso={false} rows={L} cols={[
            { h: 'Donnée', r: (t) => <div data-dref-table={t.id} data-dref-etat={t.etat}><div className="font-medium">{t.label}</div><div className="text-xs text-ink2" translate="no" lang="fr">{t.source}</div></div> },
            { h: 'Relevé le', r: (t) => (t.releve ? fmtDate(t.releve) : '—') }, { h: 'Rythme', r: (t) => t.rythmeLabel },
            { h: 'État', r: (t) => (t.etat === 'arelire' ? <Chip tone="warn">À relire</Chip> : <Chip tone="ok">Dans le délai</Chip>) }, { h: '', r: (t) => <Ouvrir ou={t.ou} /> }]} />
        </Sec>) : null; })}
    </div>
  );
}
