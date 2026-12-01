import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({...base,testMatch:'journey-roles.spec.ts',testIgnore:[],outputDir:'test-results-journey-v1'});
