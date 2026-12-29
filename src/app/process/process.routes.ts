import { Routes } from '@angular/router';

import { ProcessPage } from './process.page';

import { ProcessName } from './enum/process';
import { ProfectionMode } from './enum/profection-mode';
import { DirectionMode } from './enum/direction-mode';

import { ProfectionComponent } from './profection/profection.component';
import { MedievalProfectionComponent } from './medieval_profection/medieval_profection.component';
import { ReturnComponent } from './return/return.component';
import { CompareComponent } from './compare/compare.component';
import { FirdariaComponent } from './firdaria/firdaria.component';
import { DirectionComponent } from './direction/direction.component';
import { ProgressedPositionComponent } from './progressed_position/progressed_position.component';
import { QuadrantProcessComponent } from './quadrant_process/quadrant_process.component';
import { SecondaryProgressionComponent } from './secondary-progression/secondary-progression.component';

export const routes: Routes = [
  {
    path: '',
    component: ProcessPage,
  },
  {
    path: ProcessName.path(ProcessName.Profection),
    component: ProfectionComponent,
  },
  {
    path: ProcessName.path(ProcessName.MedievalProfection),
    component: MedievalProfectionComponent,
    data: { mode: ProfectionMode.Medieval },
  },
  {
    path: ProcessName.path(ProcessName.CustomMonthProfection),
    component: MedievalProfectionComponent,
    data: { mode: ProfectionMode.CustomMonth },
  },
  {
    path: ProcessName.path(ProcessName.CustomDayProfection),
    component: MedievalProfectionComponent,
    data: { mode: ProfectionMode.CustomDay },
  },
  {
    path: ProcessName.path(ProcessName.CustomLunarDayProfection),
    component: MedievalProfectionComponent,
    data: { mode: ProfectionMode.CustomLunarDay },
  },
  {
    path: ProcessName.path(ProcessName.Firdaria),
    component: FirdariaComponent,
  },
  {
    path: ProcessName.path(ProcessName.Direction),
    component: DirectionComponent,
  },
  {
    path: ProcessName.path(ProcessName.DailyDirection),
    component: DirectionComponent,
    data: { mode: DirectionMode.DailyDirection },
  },
  {
    path: ProcessName.path(ProcessName.SolarArc),
    component: DirectionComponent,
    data: { mode: DirectionMode.SolarArc },
  },
  {
    path: ProcessName.path(ProcessName.ProgressedPosition),
    component: ProgressedPositionComponent,
  },
  {
    path: ProcessName.path(ProcessName.SolarArcComparNative),
    component: CompareComponent,
    data: { process_name: ProcessName.SolarArcComparNative },
  },
  {
    path: ProcessName.path(ProcessName.QuadrantProcess),
    component: QuadrantProcessComponent,
  },
  {
    path: ProcessName.path(ProcessName.SecondaryProgression),
    component: SecondaryProgressionComponent,
  },
  {
    path: ProcessName.path(ProcessName.SecondaryProgressionComparNative),
    component: CompareComponent,
    data: { process_name: ProcessName.SecondaryProgressionComparNative },
  },
  {
    path: ProcessName.path(ProcessName.Transit),
    component: CompareComponent,
    data: { process_name: ProcessName.Transit },
  },
  {
    path: ProcessName.path(ProcessName.SolarcomparNative),
    component: CompareComponent,
    data: { process_name: ProcessName.SolarcomparNative },
  },
  {
    path: ProcessName.path(ProcessName.NativecomparSolar),
    component: CompareComponent,
    data: { process_name: ProcessName.NativecomparSolar },
  },
  {
    path: ProcessName.path(ProcessName.LunarcomparNative),
    component: CompareComponent,
    data: { process_name: ProcessName.LunarcomparNative },
  },
  {
    path: ProcessName.path(ProcessName.NativecomparLunar),
    component: CompareComponent,
    data: { process_name: ProcessName.NativecomparLunar },
  },
  {
    path: ProcessName.path(ProcessName.DailycomparNative),
    component: CompareComponent,
    data: { process_name: ProcessName.DailycomparNative },
  },
  {
    path: ProcessName.path(ProcessName.NativecomparDaily),
    component: CompareComponent,
    data: { process_name: ProcessName.NativecomparDaily },
  },

  {
    path: ProcessName.path(ProcessName.SolarReturn),
    component: ReturnComponent,
    data: { process_name: ProcessName.SolarReturn },
  },

  {
    path: ProcessName.path(ProcessName.LunarReturn),
    component: ReturnComponent,
    data: { process_name: ProcessName.LunarReturn },
  },

  {
    path: ProcessName.path(ProcessName.DailyReturn),
    component: ReturnComponent,
    data: { process_name: ProcessName.DailyReturn },
  },
];
