import React, { useState, useRef, useEffect, useCallback } from "react";
import { Layout, Button } from "antd";
import { Scrollbars } from "react-custom-scrollbars-2";
import { RootState } from "../../stores";
import { useSelector, useDispatch } from "react-redux";
import { updateListenCurSentence } from "../../stores/reducers/status";
import { strip } from "../../utils/number";
import Writable from "./Writable";
import "./Index.scss";
import { Domain } from "../../settings.js";
import Audio, { AudioRef } from "../Public/Audio";
import { scriptRead, scriptSentenceList } from "../../api/requestAuth";
import { useParams } from "react-router-dom";
// prettier-ignore
import { 
    EyeInvisibleOutlined, 
    EyeOutlined,
    ClearOutlined,
    FastBackwardOutlined,
    FastForwardOutlined,
    DashboardOutlined
} from "@ant-design/icons";

const shortcuts = [
    { button: "Enter", text: "To play" },
    { button: "ControlRight", text: "To pause or resume" },
    { button: "ArrowUp", text: "To speed up and play" },
    { button: "ArrowDown", text: "To speed down and play" },
];

const Index = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [script, setScript] = useState<any>({});
    const [showAnswer, setShowAnswer] = useState<boolean>(false);
    const [playSpeed, setPlaySpeed] = useState<number>(1);
    const [version, setVersion] = useState<number>(0);
    const curSentenceId = useSelector((state: RootState) => state.status.listenCurSentenceId);
    const refScrollbar = useRef<Scrollbars>(null);
    const refSentenceList = useRef<any[]>([]);
    const refSentenceMap = useRef(new Map<number, any>());
    const refSentenceCurId = useRef<number>(curSentenceId);
    const refPlaySpeed = useRef<number>(playSpeed);
    const refVideo = useRef<HTMLVideoElement>(null);
    const refAudioPay = useRef<AudioRef>(null);
    const handlerPanelPlay = () => {
        if (refVideo.current) {
            const playSpeed = refPlaySpeed.current;
            const sentenceList = refSentenceList.current;
            const sentenceCurId = refSentenceCurId.current;
            const sentenceCur = sentenceList.find(({ id }) => id === sentenceCurId);
            const theSentence = sentenceCur ? sentenceCur : sentenceList[0];
            if (theSentence && theSentence.startTime) {
                refVideo.current.currentTime = theSentence.startTime / 1000;
                refVideo.current.playbackRate = playSpeed;
                refVideo.current.play();
            }
        }
    };
    const handlerPanelPause = () => {
        if (refVideo.current) {
            const isPaused = refVideo.current.paused;
            if (isPaused) {
                const playSpeed = refPlaySpeed.current;
                refVideo.current.playbackRate = playSpeed;
                refVideo.current.play();
            } else {
                refVideo.current.pause();
            }
        }
    };
    const handlerPanelPlayBackward = () => {
        if (refVideo.current) {
            const playSpeed = refPlaySpeed.current;
            const sentenceList = refSentenceList.current;
            const sentenceCurId = refSentenceCurId.current;
            const curSentenceIndex = sentenceList.findIndex(({ id }) => id === sentenceCurId);
            const lastSentenceIndex = curSentenceIndex - 1;
            const lastSentence = sentenceList[lastSentenceIndex < 0 ? 0 : lastSentenceIndex];
            if (lastSentence && lastSentence.startTime) {
                refVideo.current.currentTime = lastSentence.startTime / 1000;
                refVideo.current.playbackRate = playSpeed;
                refVideo.current.play();
                refSentenceCurId.current = lastSentence.id;
                dispatch(updateListenCurSentence(lastSentence.id));
                const nextDom = refSentenceMap.current.get(lastSentence.id);
                if (nextDom) {
                    nextDom.reload();
                }
            }
        }
    };
    const handlerPanelPlayForward = () => {
        if (refVideo.current) {
            const playSpeed = refPlaySpeed.current;
            const sentenceList = refSentenceList.current;
            const sentenceCurId = refSentenceCurId.current;
            const curSentenceIndex = sentenceList.findIndex(({ id }) => id === sentenceCurId);
            const nextSentenceIndex = curSentenceIndex + 1;
            const nextSentence = sentenceList[nextSentenceIndex === sentenceList.length ? curSentenceIndex : nextSentenceIndex];
            if (nextSentence && nextSentence.startTime) {
                refVideo.current.currentTime = nextSentence.startTime / 1000;
                refVideo.current.playbackRate = playSpeed;
                refVideo.current.play();
                refSentenceCurId.current = nextSentence.id;
                dispatch(updateListenCurSentence(nextSentence.id));
                const nextDom = refSentenceMap.current.get(nextSentence.id);
                if (nextDom) {
                    nextDom.reload();
                }
            }
        }
    };
    const handlerPanelClearPlay = () => {
        const sentenceList = refSentenceList.current;
        if (sentenceList.length > 0) {
            const firstSentence = sentenceList[0];
            refSentenceCurId.current = firstSentence.id;
            setVersion((prev) => prev + 1);
            dispatch(updateListenCurSentence(firstSentence.id));
            if (refVideo.current) {
                refVideo.current.currentTime = firstSentence.startTime / 1000;
                refVideo.current.pause();
            }
        }
    };
    const handlerVideoTimeUpdate = (e: any) => {
        const sentenceList = refSentenceList.current;
        const sentenceCurId = refSentenceCurId.current;
        const sentenceCur = sentenceList.find(({ id }) => id === sentenceCurId);
        const theSentence = sentenceCur ? sentenceCur : sentenceList[0];
        if (theSentence) {
            if (e.target.currentTime >= theSentence.endTime / 1000) {
                refVideo.current?.pause();
            }
        }
    };
    const handlerOnComplete = useCallback((sentenceId: number) => {
        refAudioPay.current?.play("/audio/paid.mp3", 1);
        const index = refSentenceList.current.findIndex(({ id }) => id === sentenceId);
        const nextSentence = refSentenceList.current[index + 1];
        if (nextSentence) {
            refSentenceCurId.current = nextSentence.id;
            const nextDom = refSentenceMap.current.get(nextSentence.id);
            if (nextDom) {
                nextDom.focusOnFirst();
            }
        }
    }, []);
    const handlerPanelPlaySpeedUp = () => {
        if (refVideo.current) {
            const playSpeed = strip(refPlaySpeed.current + 0.2);
            const playSpeedMax = playSpeed > 2 ? 2 : playSpeed;
            const sentenceList = refSentenceList.current;
            const sentenceCurId = refSentenceCurId.current;
            const sentenceCur = sentenceList.find(({ id }) => id === sentenceCurId);
            const theSentence = sentenceCur ? sentenceCur : sentenceList[0];
            if (theSentence && theSentence.startTime) {
                refVideo.current.currentTime = theSentence.startTime / 1000;
                refVideo.current.playbackRate = playSpeedMax;
                refVideo.current.play();
                setPlaySpeed(playSpeedMax);
            }
        }
    };
    const handlerPanelPlaySpeedDown = () => {
        if (refVideo.current) {
            const playSpeed = strip(refPlaySpeed.current - 0.2);
            const playSpeedMin = playSpeed === 0 ? 0.2 : playSpeed;
            const sentenceList = refSentenceList.current;
            const sentenceCurId = refSentenceCurId.current;
            const sentenceCur = sentenceList.find(({ id }) => id === sentenceCurId);
            const theSentence = sentenceCur ? sentenceCur : sentenceList[0];
            if (theSentence && theSentence.startTime) {
                refVideo.current.currentTime = theSentence.startTime / 1000;
                refVideo.current.playbackRate = playSpeedMin;
                refVideo.current.play();
                setPlaySpeed(playSpeedMin);
            }
        }
    };
    const refCallbacks = useRef(new Map<number, (el: any) => void>());
    const getRefCallback = (id: number) => {
        if (!refCallbacks.current.has(id)) {
            refCallbacks.current.set(id, (el) => {
                if (el) {
                    refSentenceMap.current.set(id, el);
                } else {
                    refSentenceMap.current.delete(id);
                }
            });
        }
        return refCallbacks.current.get(id)!;
    };
    useEffect(() => {
        scriptRead({ scriptId: id }).then((res) => {
            if (res.code === 1) {
                setScript(res.data);
            }
        });
        scriptSentenceList({ scriptId: id }).then((res) => {
            if (res.code === 1) {
                refSentenceList.current = res.data;
            }
        });
        const videoElem = refVideo.current;
        const keyboardEvenHandler = (event: KeyboardEvent) => {
            const active = document.activeElement;
            // prettier-ignore
            const isTyping = 
                active instanceof HTMLTextAreaElement || 
                active?.getAttribute("contenteditable") === "true";
            if (isTyping) {
                return;
            }
            if (event.code === "Enter") {
                event.preventDefault();
                handlerPanelPlay();
            }
            if (event.code === "ControlRight") {
                event.preventDefault();
                handlerPanelPause();
            }
            if (event.code === "ArrowUp") {
                event.preventDefault();
                handlerPanelPlaySpeedUp();
            }
            if (event.code === "ArrowDown") {
                event.preventDefault();
                handlerPanelPlaySpeedDown();
            }
        };
        window.addEventListener("keydown", keyboardEvenHandler);
        return () => {
            window.removeEventListener("keydown", keyboardEvenHandler);
            if (videoElem) {
                videoElem.pause();
                videoElem.removeAttribute("src");
                videoElem.load();
                dispatch(updateListenCurSentence(refSentenceCurId.current));
            }
        };
    }, []);
    useEffect(() => {
        refPlaySpeed.current = playSpeed;
    }, [playSpeed]);
    return (
        <Layout id="listen-index" className="main-inner">
            <div className="main-inner-item-aside">
                <video style={{ width: "100%", maxHeight: "100%", margin: "0px auto" }} id="video" onTimeUpdate={handlerVideoTimeUpdate} ref={refVideo}>
                    <source src={`${Domain}/database/${id}/video.mp4`} type="video/mp4" /> Your browser does not support video tag.
                </video>
            </div>
            <div className="main-inner-item-main" style={{ position: "relative", padding: "32px 0 0" }}>
                <section id="panel">
                    <Button icon={<FastBackwardOutlined />} className="btn" onClick={handlerPanelPlayBackward}></Button>
                    <Button icon={showAnswer ? <EyeInvisibleOutlined /> : <EyeOutlined />} onClick={(_) => setShowAnswer(!showAnswer)} className="btn" />
                    <Button icon={<DashboardOutlined />} className="btn">
                        {playSpeed}
                    </Button>
                    <Button icon={<ClearOutlined />} className="btn" onClick={handlerPanelClearPlay}></Button>
                    <Button icon={<FastForwardOutlined />} className="btn" onClick={handlerPanelPlayForward}></Button>
                </section>
                <Scrollbars ref={refScrollbar}>
                    <article id="script" key={version}>
                        <React.Fragment>
                            {script.title && <h1>{script.title}</h1>}
                            {script.scenes &&
                                script.scenes.map((scene: any, index: any) => {
                                    return (
                                        <section className="scene" key={index}>
                                            {scene.name && <h2>{scene.name}</h2>}
                                            {scene.paragraphs.map((paragraph: any) => {
                                                return (
                                                    <React.Fragment key={paragraph.id}>
                                                        <p key={paragraph.id}>
                                                            {paragraph.role && <i className="role">{paragraph.role}: </i>}
                                                            {paragraph.sentences.map((sentence: any) =>
                                                                // prettier-ignore
                                                                <Writable 
                                                                    key={sentence.id}
                                                                    id={sentence.id}
                                                                    ref={getRefCallback(sentence.id)}
                                                                    sentence={sentence} 
                                                                    showAnswer={showAnswer} 
                                                                    active={sentence.id === refSentenceCurId.current}
                                                                    onComplete={handlerOnComplete} 
                                                                    />,
                                                            )}
                                                        </p>
                                                    </React.Fragment>
                                                );
                                            })}
                                        </section>
                                    );
                                })}
                        </React.Fragment>
                    </article>
                </Scrollbars>
                <Audio ref={refAudioPay} loop={false} />
            </div>
            <div className="main-inner-item-aside">
                <div className="main-inner-item-aside">
                    <ul className="shortcuts" style={{ width: "100%", maxHeight: "100%" }}>
                        {shortcuts.map((si, k) => (
                            <li key={k}>
                                <Button>{si.button}</Button>
                                <span>{si.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Layout>
    );
};

export default Index;
