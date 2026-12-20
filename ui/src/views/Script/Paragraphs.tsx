import React, { useRef, useEffect, useImperativeHandle } from "react";
import { Input, Space, Select, Button } from "antd";
import { ScriptParagraphWithSentences, ScriptSentence, ScriptRole, ScriptScene } from "../../types/Data";
import { AimOutlined, EnterOutlined } from "@ant-design/icons";
import { strip } from "../../utils/number";
import "./Paragraphs.scss";

interface ParagraphsProps {
    paragraphs: ScriptParagraphWithSentences[];
    roles: ScriptRole[];
    scenes: ScriptScene[];
    focus: boolean;
    onParagraphInsert?: (prevId: number | null, nextId: number | null) => void;
    onParagraphUpdate?: (paragraphId: number, roleId: number, sceneId: number) => void;
    onParagraphDelete?: (pId: number) => void;
    onParagraphCut?: (prevId: number | null, nextId: number | null, sentenceIds: number[]) => void;
    onParagraphCombine?: (prevId: number | null, currId: number | null) => void;
    onSentenceInsert?: (paragraphId: number, prevId: number | null, nextId: number | null) => void;
    onSentenceDelete?: (paragraphId: number, sentenceId: number) => void;
    onSentenceUpdate?: (paragraphId: number, sentenceId: number, startTime: number, endTime: number, text: string, piece: string) => void;
    onLocateTime?: (time: number) => void;
    onActive?: () => void;
}

export interface ParagraphsRef {
    insertParagraph: () => void;
    deleteParagraph: () => void;
    cutParagraph: () => void;
    combineParagraph: () => void;
    insertSentence: () => void;
    deleteSentence: () => void;
}

// prettier-ignore
const Paragraphs = React.forwardRef<ParagraphsRef, ParagraphsProps>(({ 
        paragraphs, 
        roles, 
        scenes, 
        focus,
        onParagraphInsert, 
        onParagraphUpdate, 
        onParagraphDelete, 
        onParagraphCut, 
        onParagraphCombine, 
        onSentenceInsert, 
        onSentenceDelete, 
        onSentenceUpdate, 
        onLocateTime,
        onActive
    }, ref) => {
    const refCurPId = useRef<number>(0);
    const refCurSId = useRef<number>(0);
    const refSentenceMap = useRef(new Map<number, any>());
    const handlerSetActive = (pOrderNum: number, sOrderNum: number) => {
        refCurPId.current = pOrderNum;
        refCurSId.current = sOrderNum;
        if (onActive !== undefined) {
            onActive();
        }
    };
    const handlerParagraphInsert = () => {
        if (onParagraphInsert !== undefined) {
            if (paragraphs.length > 0) {
                const pID = refCurPId.current;
                const curParagraphIndex = paragraphs.findIndex(({ id }) => id === pID);
                if (curParagraphIndex !== -1) {
                    const nextParagraph = paragraphs[curParagraphIndex + 1];
                    onParagraphInsert(pID, nextParagraph ? nextParagraph.id : null);
                }
            } else {
                onParagraphInsert(null, null);
            }
        }
    };
    const handlerParagraphDelete = () => {
        if (onParagraphDelete !== undefined) {
            const pId = refCurPId.current;
            const curParagraph = paragraphs.find(({ id }) => id === pId);
            if (curParagraph) {
                onParagraphDelete(pId);
            }
        }
    };
    const handlerParagraphCut = () => {
        if (onParagraphCut !== undefined) {
            const pID = refCurPId.current;
            const sID = refCurSId.current;
            const curParagraphIndex = paragraphs.findIndex(({ id }) => id === pID);
            if (curParagraphIndex !== -1) {
                const curPSentences = paragraphs[curParagraphIndex].sentences;
                if (curPSentences.length > 1) {
                    const curSIndex = curPSentences.findIndex(({ id }) => id === sID);
                    if (curSIndex > 0) {
                        const sentenceIds = curPSentences.slice(curSIndex).map((s) => s.id);
                        const nextParagraph = paragraphs[curParagraphIndex + 1];
                        onParagraphCut(pID, nextParagraph ? nextParagraph.id : null, sentenceIds);
                    }
                }
            }
        }
    };
    const handlerParagraphCombine = () => {
        if (onParagraphCombine !== undefined) {
            const pID = refCurPId.current;
            const curParagraphIndex = paragraphs.findIndex(({ id }) => id === pID);
            if (curParagraphIndex !== -1) {
                const prevParagraph = paragraphs[curParagraphIndex - 1];
                if (prevParagraph) {
                    onParagraphCombine(prevParagraph.id, pID);
                }
            }
        }
    };
    const handlerSentenceInsert = () => {
        if (onSentenceInsert !== undefined) {
            const pID = refCurPId.current;
            const sID = refCurSId.current;
            const curParagraph = paragraphs.find(({ id }) => id === pID);
            if (curParagraph) {
                const curPSentences = curParagraph.sentences;
                const curSentenceIndex = curPSentences.findIndex(({ id }) => id === sID);
                if (curSentenceIndex !== -1) {
                    const nextSentence = curPSentences[curSentenceIndex + 1];
                    onSentenceInsert(pID, sID, nextSentence ? nextSentence.id : null);
                }
            }
        }
    };
    const handlerSentenceDelete = () => {
        if (onSentenceDelete !== undefined) {
            const pID = refCurPId.current;
            const sID = refCurSId.current;
            const curParagraph = paragraphs.find(({ id }) => id === pID);
            if (curParagraph) {
                const curPSentences = curParagraph.sentences;
                if (curPSentences.length > 1) {
                    const curSentence = curPSentences.find(({ id }) => id === sID);
                    if (curSentence) {
                        onSentenceDelete(curParagraph.id, curSentence.id);
                    }
                }
            }
        }
    };
    const handlerSentenceFocus = () => {
        const pID = refCurPId.current;
        const curParagraph = paragraphs.find(({ id }) => id === pID);
        if (curParagraph) {
            if (curParagraph.sentences.length > 0) {
                const maxID = Math.max(1, ...curParagraph.sentences.map((s) => s.id));
                const dom = refSentenceMap.current.get(maxID);
                dom.focus();
            }

        }
    };
    const handlerSentenceUpdateStartTime = (paragraphId: number, sentence: ScriptSentence, value: string) => {
        if (onSentenceUpdate !== undefined) {
            const precision = Number(strip(value).toFixed(3));
            onSentenceUpdate(paragraphId, sentence.id, Math.round(precision * 1000), sentence.endTime, sentence.text, sentence.piece);
        }
    };
    const handlerSentenceUpdateEndTime = (paragraphId: number, sentence: ScriptSentence, value: string) => {
        if (onSentenceUpdate !== undefined) {
            const precision = Number(strip(value).toFixed(3));
            onSentenceUpdate(paragraphId, sentence.id, sentence.startTime, Math.round(precision * 1000), sentence.text, sentence.piece);
        }
    };
    const handlerSentenceUpdateText = (paragraphId: number, sentence: ScriptSentence, value: string) => {
        if (onSentenceUpdate !== undefined) {
            onSentenceUpdate(paragraphId, sentence.id, sentence.startTime, sentence.endTime, value, sentence.piece);
        }
    };
    const handlerLocateTime = (time: number) => {
        if (onLocateTime !== undefined) {
            onLocateTime(time);
        }
    };
    const handlerButtTime = (pId: number, sId: number) => {
        if (onSentenceUpdate !== undefined) {
            const curParagraph = paragraphs.find(({ id }) => id === pId);
            const curParagraphIndex = paragraphs.findIndex(({ id }) => id === pId);
            if (curParagraph !== undefined) {
                const curParagraphSentences = curParagraph.sentences;
                const curSentence = curParagraphSentences.find(({ id }) => id === sId);
                const curSentenceIndex = curParagraphSentences.findIndex(({ id }) => id === sId);
                if (curSentence !== undefined) {
                    const lastSentence = curParagraphSentences[curSentenceIndex - 1];
                    if (lastSentence !== undefined) {
                        onSentenceUpdate(
                            curParagraph.id, 
                            curSentence.id, 
                            strip(lastSentence.endTime + 1), 
                            curSentence.endTime, 
                            curSentence.text ? curSentence.text : "",
                            curSentence.piece ? curSentence.piece : ""
                        );
                    } else {
                        const lastParagraph = paragraphs[curParagraphIndex - 1];
                        if (lastParagraph) {
                            const lastParagraphSentences = lastParagraph.sentences;
                            const theSentence = lastParagraphSentences[lastParagraphSentences.length - 1];
                            if (theSentence !== undefined) {
                                onSentenceUpdate(
                                    curParagraph.id, 
                                    curSentence.id, 
                                    strip(theSentence.endTime + 1), 
                                    curSentence.endTime, 
                                    curSentence.text ? curSentence.text : "",
                                    curSentence.piece ? curSentence.piece : ""
                                );
                            }
                        }
                    }
                }
            }
        }
    };
    const handlerSceneChange = (paragraph: any, value: number) => {
        if (onParagraphUpdate !== undefined) {
            onParagraphUpdate(paragraph.id, paragraph.roleId, value);
        }
    };
    const handlerRoleChange = (paragraph: any, value: number) => {
        if (onParagraphUpdate !== undefined) {
            onParagraphUpdate(paragraph.id, value, paragraph.sceneId);
        }
    };
    useImperativeHandle(ref, () => ({
        insertParagraph: handlerParagraphInsert,
        deleteParagraph: handlerParagraphDelete,
        cutParagraph: handlerParagraphCut,
        combineParagraph: handlerParagraphCombine,
        insertSentence: handlerSentenceInsert,
        deleteSentence: handlerSentenceDelete,
    }));
    useEffect(() => {
        if (focus) {
            const pID = refCurPId.current;
            const curParagraph = paragraphs.find(({ id }) => id === pID);
            if (curParagraph) {
                const maxID = Math.max(0, ...curParagraph.sentences.map((s) => s.id));
                const dom = refSentenceMap.current.get(maxID);
                dom.focus();
            }
        }
    }, [paragraphs]);
    return (
        <div id="script-paragraphs">
            {paragraphs.map((paragraph) => {
                return (
                    <div className="paragraph" key={paragraph.id}>
                        <div className="meta">
                             {/* prettier-ignore */}
                            <Select 
                                value={paragraph.sceneId} 
                                size="small" 
                                onChange={(v) => handlerSceneChange(paragraph, v)} 
                                options={scenes.map((v) => ({ label: v.name, value: v.id }))} />
                            {/* prettier-ignore */}
                            <Select 
                                size="small" 
                                value={paragraph.roleId} 
                                onChange={(v) => handlerRoleChange(paragraph, v)} 
                                options={roles.map((v) => ({ label: v.name, value: v.id }))} />
                        </div>
                        {paragraph.sentences.map((sentence: any) => {
                            return (
                                <div className="sentence" key={`${sentence.id}${sentence.startTime}${sentence.endTime}`}>
                                    <Space size="small" className="time" direction="vertical">
                                        <Space size="small" className="time-inner">
                                            {/* prettier-ignore */}
                                            <Input 
                                                size="small" 
                                                className="time-input" 
                                                defaultValue={sentence.startTime / 1000} 
                                                onFocus={(_) => handlerSetActive(paragraph.id, sentence.id)} 
                                                onBlur={(e) => handlerSentenceUpdateStartTime(paragraph.id, sentence, e.target.value)} />
                                            <Button icon={<AimOutlined />} onClick={() => handlerLocateTime(sentence.startTime / 1000)} />
                                            <Button icon={<EnterOutlined />} onClick={() => handlerButtTime(paragraph.id, sentence.id)} />
                                        </Space>
                                        <Space size="small" className="time-inner end">
                                            {/* prettier-ignore */}
                                            <Input 
                                                size="small" 
                                                className="time-input" 
                                                defaultValue={sentence.endTime / 1000} 
                                                onFocus={(_) => handlerSetActive(paragraph.id, sentence.id)} 
                                                onBlur={(e) => handlerSentenceUpdateEndTime(paragraph.id, sentence, e.target.value)} />
                                            <Button icon={<AimOutlined />} onClick={() => handlerLocateTime(sentence.endTime / 1000)} />
                                            <Button icon={<EnterOutlined />} />
                                        </Space>
                                    </Space>
                                    {/* prettier-ignore */}
                                    <Input.TextArea 
                                        ref={(el) => { el && (refSentenceMap.current.set(sentence.id, el)) }} 
                                        spellCheck={true}
                                        autoSize 
                                        className="text" 
                                        defaultValue={sentence.text} 
                                        onFocus={(_) => handlerSetActive(paragraph.id, sentence.id)} 
                                        onBlur={(e) => handlerSentenceUpdateText(paragraph.id, sentence, e.target.value)} />
                                </div>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
});

export default Paragraphs;
