import { ContactFormField } from './contact-form-field';
import { illustratedForm, switchModelForm } from '@/lib/standex/contact-forms';
import { Button } from '@/components/ui/button';
import { t, msg } from '@/lib/i18n/core';
import { MagnetPicker } from './magnet-picker';
import { isEndSlide, type WorkshopConfig } from '@/lib/standex/magnetic-workshop';
import { publishedClasses } from '@/lib/standex/magnetics/registries';
import { catalogueClasses } from '@/lib/standex/catalogue-pedagogical';
import { catalogueThresholds } from '@/lib/standex/catalogue-response';
import { sensorById } from '@/lib/standex/sensor-catalog';
import { ChevronRight } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { slideClearance, slideGapLimit } from '@/lib/standex/discovery-slide';
import { discoveryPatch } from '@/lib/standex/discovery-preset';

/** Colonne de découverte : disposition, mouvement, quart de tour et placement simple.
 * Les réglages détaillés restent disponibles après import ou en exploration ;
 * une configuration existante n'est jamais réécrite parce que sa commande devient invisible. */
export function ClientPedagogicalControls({config,update,onCatalog,approachControls}: {
  config:WorkshopConfig;update:(patch:Partial<WorkshopConfig>)=>void;onCatalog:()=>void;onCable:()=>void;approachControls?:ReactNode;
}) {
  // Keep an existing selection, but do not offer documented G as a new simulation
  // choice: the current model has no threshold for it. Contact names stay unranked.
  const form = illustratedForm(config);
  const sensitivityLabel = t(form === 'A' ? 'Sensibilité magnétique' : 'Sensibilité de l’illustration');
  // The documented changeover is MK06-8-H. Never offer an NO class on that part.
  const available = config.sensorId === "MK06-8" && form === "C" ? [] : catalogueClasses(config.sensorId,config.magnetModel,publishedClasses(config.sensorId,config.magnetModel))
    .filter(value => {
      const modelForm = switchModelForm(config.sensorId, value);
      if (modelForm) return modelForm === form;
      return !/^[A-G]$/.test(value) || catalogueThresholds(value) !== null;
    });
  const classes=[...new Set([config.sensitivity,...available])].sort();
  const ordinalClasses=classes.every(c=>/^[A-G]$/.test(c));
  const slideMax=useMemo(()=>config.motion==='slide'?slideGapLimit(config):15,[config.sensorId,config.magnetModel,config.sensitivity,config.motion,config.geometry,config.slideVersion,config.magnetAngle,config.magnetTilt,config.sensorAngle]);
  const endSlide=isEndSlide(config),clearance=slideClearance(config),gap=config.offset-clearance;
  const gapLabel=endSlide?t('Écart fixe entre les extrémités'):t('Écart minimal entre le capteur et l’aimant');
  const motions:[WorkshopConfig['motion'],string][]=[['approach',t('Approche et retrait')],['slide',t('Passage latéral')]];
  return <div className="mw-ped-controls" data-testid="client-pedagogical-controls">
    <h2 className="t-title-m">{t(sensorById(config.sensorId).name)}</h2>
    <Button variant="secondary" onClick={onCatalog}>{t('Changer de couple')}</Button>
    <ContactFormField config={config} update={update} />
    {available.length > 0 && (ordinalClasses || classes.length > 1) && (ordinalClasses ? <div className="mw-sensitivity-control">
      <label className="mw-field"><span>{sensitivityLabel}<output className="t-caption">{msg('Classe {0}',[config.sensitivity])}</output></span>
        {classes.length>1&&<input type="range" aria-label={sensitivityLabel} aria-valuetext={msg('Classe {0}',[config.sensitivity])} min="0" max={classes.length-1} step="1" value={classes.indexOf(config.sensitivity)} onInput={e=>update({sensitivity:classes[Number(e.currentTarget.value)]!})}/>}
      </label>
      {classes.length>1&&<div className="mw-sensitivity-ends t-caption"><span>{t('Plus sensible · détecte de plus loin')}</span><span>{t('Moins sensible · aimant plus proche')}</span></div>}
    </div> : <label className="mw-select-label">{t('Modèle du contact')}<select aria-label={t('Modèle du contact')} value={config.sensitivity} onChange={e=>{
      const sensitivity = e.target.value;
      update({ sensitivity, contactForm: switchModelForm(config.sensorId, sensitivity) ?? config.contactForm });
    }}>{classes.map(c=><option key={c} value={c}>{c}</option>)}</select></label>)}
    {!config.machine&&<>
      <section className="mw-choice" aria-label={t('Disposition')}>
        {approachControls}
      </section>
      <section className="mw-choice" aria-label={t('Mouvement')}>
        <p className="t-label">{t('Mouvement')}</p>
        <div className="mw-approach-row">
          {motions.map(([id,label])=><button key={id} type="button" className="mw-approach-button" aria-pressed={config.motion===id} onClick={()=>update(discoveryPatch(config,{motion:id}))}><span>{t(label)}</span></button>)}
        </div>
        {endSlide&&<p className="t-caption">{t('Balayage devant l’extrémité du capteur, sans rotation. L’écart dans l’axe reste fixe.')}</p>}
        {config.motion==='slide'&&config.geometry==='D3'&&!endSlide&&<p className="t-caption">{t('Trajectoire enregistrée conservée. Sélectionnez à nouveau Passage latéral pour balayer devant l’extrémité du capteur.')}</p>}
      </section>
      <section className="mw-choice" aria-label={t('Orientation de l’aimant')}>
        <p className="t-label">{t('Orientation de l’aimant')}</p>
        <Button variant="secondary" data-testid="quarter-turn" onClick={()=>update(discoveryPatch(config,{magnetAngle:((config.magnetAngle+90+180)%360)-180}))}>{t('Tourner de 90°')}</Button>
        <p className="t-caption">{config.magnetAngle===0?t('Aucune rotation appliquée'):msg('Rotation appliquée : {0}°',[config.magnetAngle])}</p>
      </section>
      {config.motion==='slide'&&<label className="mw-field"><span>{gapLabel}<output className="t-metric">{Math.round(gap*100)/100} mm</output></span><input type="range" aria-label={gapLabel} min={Math.min(.25,gap)} max={Math.max(slideMax,gap)} step="0.25" value={gap} onInput={e=>update({offset:clearance+Number(e.currentTarget.value)})}/></label>}
      {config.motion==='approach'&&<>
        <div className="mw-offset-control">
          <label className="mw-field"><span>{t('Décalage de l’aimant')}<output className="t-metric">{config.lateralShift>0?'+':''}{config.lateralShift} mm</output></span><input type="range" aria-label={t('Décalage de l’aimant')} min={Math.min(-20,config.lateralShift)} max={Math.max(20,config.lateralShift)} step="0.5" value={config.lateralShift} onInput={e=>update({lateralShift:Number(e.currentTarget.value)})}/></label>
          <button type="button" className="mw-text-button" disabled={config.lateralShift===0} onClick={()=>update({lateralShift:0})}>{t('Recentrer')}</button>
        </div>
        <label className="mw-field"><span>{t('Écart minimal entre le capteur et l’aimant')}<output className="t-metric">{config.end} mm</output></span><input type="range" aria-label={t('Écart minimal entre le capteur et l’aimant')} min="0.25" max="15" step="0.25" value={config.end} onInput={e=>update({end:Number(e.currentTarget.value)})}/></label>
      </>}
    </>}
    <details className="mw-advanced mw-disclosure"><summary><ChevronRight aria-hidden="true" className="mw-disclosure-chevron" size={20}/>{t('Caractéristiques de l’aimant')}</summary>
      <MagnetPicker sensorId={config.sensorId} value={config.magnetModel} onChange={magnetModel=>update({magnetModel})}/>
      {form==="A"&&config.guideReference&&<p className="t-caption">{t('Référence documentaire')} : {config.guideReference}</p>}
    </details>

  </div>;
}
