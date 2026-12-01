import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({...base,testMatch:'portfolio-workspace.spec.ts',testIgnore:[],outputDir:'test-results-portfolio-v2'});
