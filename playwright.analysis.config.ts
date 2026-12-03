import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({...base,testMatch:'analysis-backtest-import.spec.ts',testIgnore:[],outputDir:'test-results-analysis-v2'});
