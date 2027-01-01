/* ============ NUMÉRO D'UNE AUTRE SUITE (0.226, chantier a) ============
   Une pesée ou un marc de janvier à juillet saisi avant la 0.226 garde le numéro de la suite de son année civile (10d) : l'année est dite à côté. */
function NumSerie({ o }) { const s = regAutreSerie(o); return s ? <Chip data-num-serie={s} title="Numéro donné dans la suite de cette année civile, avant que les pesées de janvier à juillet suivent leur campagne : il ne change pas.">{String(s)}</Chip> : null; }
