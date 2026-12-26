/* ============ DROITS À PART DANS LES PROFILS (0.205.0-alpha.1, audit L3a-03, L3a-04, L1-06) ============
   Fiche d'un profil : « Contrats d'achat » (aucun, lecture, saisie) et « Réglages techniques et seuils de conformité » (case) ; liste des
   profils : ce que chacun permet, et un avis pour l'administrateur (qui a moins qu'avant, comment le changer). Règles : 34h. */
const DFIN_CONTRATS = [['aucun', '✕ Aucun'], ['lecture', '👁 Lecture'], ['ecriture', '✎ Saisie']];
// droits de lecture : lit('intrants', 'analyses') = un au moins de ces modules est lisible (sans identifiants : toujours)
const useLit = () => { const { db, uid } = useApp(); return (...mods) => unLisible(db, uid, mods); };
// état du formulaire : profil prêt encore d'origine ou réglé = ses droits ; copie d'un profil prêt = les mêmes, écrits ; nouveau = rien
function dfinFormInit(p0, id) { if (!p0) return { contrats: 'aucun', technique: false }; const x = profilDroitsFins(p0); return id || x.source === 'avant' ? {} : { contrats: x.contrats, technique: x.technique === 'ecriture' }; }
function DroitsFinsGroupe({ f, setF, p0, fixe }) {
  const base = p0 ? profilDroitsFins(p0) : null; const suit = !!base && base.source === 'avant'; const eff = fixe ? { contrats: 'ecriture', technique: 'ecriture', conformite: 'ecriture' } : suit ? profilDroitsFins({ modules: f.modules, speciaux: f.speciaux }) : base || {};
  const d = f.droitsFins || {}; const contrats = d.contrats || eff.contrats || 'aucun'; const tech = typeof d.technique === 'boolean' ? d.technique : eff.technique === 'ecriture' && eff.conformite === 'ecriture';
  const set = (k, v) => setF((x) => ({ ...x, droitsFins: { ...(x.droitsFins || {}), [k]: v } })); const [nC, nT] = DROITS_FINS;
  return (<Group label="Contrats, réglages techniques et seuils" className="mt-3">
    <div className="droits-grille" data-droits-fins={suit ? 'avant' : 'regle'}>
      <div className="droits-ligne" data-droit-fin="contrats"><span className="droits-mod"><span>{nC[1]}</span><span className="block text-xs text-ink2">{nC[2]}</span></span>
        <span className="droits-choix" role="radiogroup" aria-label={nC[1]}>{DFIN_CONTRATS.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={contrats === v} disabled={fixe} className={cx('droits-btn', contrats === v && 'on', v)} onClick={() => set('contrats', v)} data-droit-fin-contrats={v}>{l}</button>)}</span></div>
    </div>
    <label className="droits-sp mt-2"><input type="checkbox" className="h-4 w-4" style={{ accentColor: 'var(--accent)' }} checked={tech} disabled={fixe} onChange={(e) => set('technique', e.target.checked)} aria-label={nT[1]} data-droit-fin-technique="" /><span><b className="text-sm">{nT[1]}</b><span className="block text-xs text-ink2">{nT[2]}</span></span></label>
    {suit && !fixe ? <p className="help mt-1" data-droits-fins-avant="">Profil créé ou modifié par votre exploitation : rien n’a été retiré. Tant que vous ne changez rien ici, les contrats suivent le Pressoir, les réglages techniques suivent les Paramètres, et les seuils suivent les Intrants.</p> : null}
  </Group>);
}
// ligne d'une carte de profil : ce qu'il permet, et s'il suit la règle d'Œnotrack
function DroitsFinsLigne({ p }) {
  if (!p || p.fixe) return null; const x = profilDroitsFins(p);
  return (<div className="flex flex-wrap items-center gap-1 text-xs text-ink2" data-profil-droits-fins={x.source}><span>{`Contrats d’achat : ${{ aucun: 'aucun accès', lecture: 'lecture', ecriture: 'saisie' }[x.contrats]}`}</span><span>·</span><span>{`Réglages techniques : ${x.technique === 'ecriture' ? 'oui' : 'non'}`}</span><span>·</span><span>{`Seuils de conformité : ${x.conformite === 'ecriture' ? 'oui' : 'non'}`}</span>{x.source === 'origine' ? <Chip tone="info">profil prêt</Chip> : null}</div>);
}
const DFIN_PERTES = { contrats: 'contrats d’achat', technique: 'réglages techniques', conformite: 'seuils de conformité' };
// avis de l'administrateur, en tête de la liste des profils
function DroitsFinsAvis() {
  const { db, uid } = useApp(); const L = useMemo(() => dfinConcernes(db), [db]); if (!securiteActive(db) || !estAdmin(db, uid)) return null;
  return (<div className="mb-3" data-droits-fins-avis={L.length}><Aide id="droits-fins-205" titre="Droits des profils prêts" resume="Les contrats d’achat, les réglages techniques et les seuils de conformité ont leur propre droit.">
    <p>Les profils prêts que vous n’avez pas changés suivent la nouvelle règle : contrats d’achat pour le chef de cave et l’administratif ; réglages techniques et seuils de conformité pour le chef de cave.</p>
    <p>Les profils que vous avez créés ou modifiés gardent leurs droits. Pour changer la règle d’un profil prêt, ouvrez-le avec « Modifier ».</p>
    {L.length ? <div className="mt-2 space-y-1"><b className="text-sm">Personnes qui ont moins de droits qu’avant</b>{L.map((x) => <div key={x.id} className="flex flex-wrap items-center gap-1 text-sm" data-droits-fins-personne={x.id}><span translate="no">{x.nom}</span><span>—</span>{x.perd.map((k) => <Chip key={k}>{DFIN_PERTES[k]}</Chip>)}</div>)}</div> : null}
  </Aide></div>);
}
