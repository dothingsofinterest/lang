import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Vocabulary, ScriptSentence } from "../../types/Data";

type initialState = {
    catalogFolding: boolean;
    videoScriptWaveformZoom: number;
    videoMatchingSentence: number;
    videoMatchingSentencePos: number;
    videoExampleRecognMatching: number;
    videoExampleTranslationMatching: number;
    loadingUploadVideo: number;
    loadingImportData: number;
    readCurSentence: any;
    readCurSentenceIndex: number;
    readVideoCurrentTime: number;
    readScrollPos: number;
    curSentence: ScriptSentence | null;
};

const initialState: initialState = {
    catalogFolding: false,
    videoScriptWaveformZoom: 0,
    videoMatchingSentence: 0,
    videoMatchingSentencePos: 0,
    videoExampleRecognMatching: 0,
    videoExampleTranslationMatching: 0,
    loadingUploadVideo: 0,
    loadingImportData: 0,
    readCurSentence: null,
    readCurSentenceIndex: 0,
    readVideoCurrentTime: 0,
    readScrollPos: 0,
    curSentence: null,
};

const slice = createSlice({
    name: "status",
    initialState,
    reducers: {
        updateCatalogFolding: (state, action: PayloadAction<boolean>) => {
            state.catalogFolding = action.payload;
        },
        updateVideoMatchingSentence: (state, action: PayloadAction<number>) => {
            state.videoMatchingSentence = action.payload;
        },
        updateVideoMatchingSentencePos: (state, action: PayloadAction<number>) => {
            state.videoMatchingSentencePos = action.payload;
        },
        updateVideoExampleRecognMatching: (state, action: PayloadAction<number>) => {
            state.videoExampleRecognMatching = action.payload;
        },
        updateVideoExampleTranslationMatching: (state, action: PayloadAction<number>) => {
            state.videoExampleTranslationMatching = action.payload;
        },
        updateVideoScriptWaveformZoom: (state, action: PayloadAction<number>) => {
            state.videoScriptWaveformZoom = action.payload;
        },
        updateLoadingUploadVideo: (state, action: PayloadAction<number>) => {
            state.loadingUploadVideo = action.payload;
        },
        updateLoadingImportData: (state, action: PayloadAction<number>) => {
            state.loadingImportData = action.payload;
        },
        updateReadCurSentence: (state, action: PayloadAction<any>) => {
            state.readCurSentence = action.payload;
        },
        updateReadVideoCurrentTime: (state, action: PayloadAction<number>) => {
            state.readVideoCurrentTime = action.payload;
        },
        updateReadScrollPos: (state, action: PayloadAction<number>) => {
            state.readScrollPos = action.payload;
        },
        updateCurSentence: (state, action: PayloadAction<null | ScriptSentence>) => {
            state.curSentence = action.payload;
        },
    },
});

// prettier-ignore
export const { 
    updateCatalogFolding,
    updateReadScrollPos, 
    updateReadCurSentence, 
    updateReadVideoCurrentTime, 
    updateVideoMatchingSentence, 
    updateVideoMatchingSentencePos, 
    updateVideoExampleRecognMatching, 
    updateVideoExampleTranslationMatching,
    updateVideoScriptWaveformZoom, 
    updateLoadingUploadVideo,
    updateLoadingImportData,
    updateCurSentence
} = slice.actions;

export default slice.reducer;
