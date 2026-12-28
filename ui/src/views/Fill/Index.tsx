import React, { useState, useRef, useEffect } from "react";
import { Layout, Button } from "antd";
import { RootState } from "../../stores";
import Writable from "./Writable";
import { useSelector, useDispatch } from "react-redux";
import { scriptRead, scriptSentenceList } from "../../api/requestAuth";
import { updateCurSentence } from "../../stores/reducers/status";
import { Scrollbars } from "react-custom-scrollbars-2";
import config from ".././../config";
import { useParams } from "react-router-dom";
import "./Index.scss";
// prettier-ignore
import { 
    FastBackwardOutlined,
    FastForwardOutlined,
    EyeInvisibleOutlined, 
    ClearOutlined,
    EyeOutlined
} from "@ant-design/icons";

const Index = () => {
    const dispatch = useDispatch();
    const { id } = useParams();
    const [script, setScript] = useState<any>({});
    const [showOrigin, setShowOrigin] = useState<boolean>(false);
    const curSentence = useSelector((state: RootState) => state.status.curSentence);
    const refScrollbar = useRef<Scrollbars>(null);
    const refSentenceList = useRef<any[]>([]);
    const refSentenceMap = useRef(new Map<number, any>());
    const refVideo = useRef<HTMLVideoElement>(null);
    const refCurSentence = useRef<any>(curSentence);
    const handlerOnComplete = (sentenceId: number) => {
        const index = refSentenceList.current.findIndex(({ id }) => id === sentenceId);
        const nextSentence = refSentenceList.current[index + 1];
        if (nextSentence) {
            const nextDom = refSentenceMap.current.get(nextSentence.id);
            if (nextDom) {
                nextDom.focusOnFirst();
            }
            if (refVideo.current) {
                refVideo.current.currentTime = (nextSentence.startTime + 500) / 1000;
            }
            dispatch(updateCurSentence((refCurSentence.current = nextSentence)));
        }
    };
    useEffect(() => {
        scriptRead({ scriptId: id }).then((res) => {
            if (res.code === 1) {
                setScript(res.data);
            }
        });
        scriptSentenceList({ scriptId: id }).then((res) => {
            if (res.code === 1) {
                refSentenceList.current = res.data.filter((v: any) => v.piece);
                dispatch(updateCurSentence(curSentence ? res.data.find((item: any) => item.id === curSentence.id) : res.data[0]));
            }
        });
    }, []);
    return (
        <Layout id="fill-index" className="main-inner">
            <div className="main-inner-item-aside">
                <video style={{ width: "100%", maxHeight: "100%", margin: "0px auto" }} id="video" ref={refVideo}>
                    <source src={`${config.STORAGE_FOLDER}/${id}/video.mp4`} type="video/mp4" /> Your browser does not support video tag.
                </video>
            </div>
            <div className="main-inner-item-main" style={{ position: "relative", padding: "32px 0 0" }}>
                <section id="panel">
                    <Button icon={<FastBackwardOutlined />} className="btn"></Button>
                    <Button icon={showOrigin ? <EyeInvisibleOutlined /> : <EyeOutlined />} onClick={(_) => setShowOrigin(!showOrigin)} className="btn" />
                    <Button icon={<FastForwardOutlined />} className="btn"></Button>
                    <Button icon={<ClearOutlined />} className="btn"></Button>
                </section>
                <Scrollbars ref={refScrollbar}>
                    <article id="script">
                        <React.Fragment>
                            {script.title && <h1>{script.title}</h1>}
                            {script.scenes &&
                                script.scenes.map((scene: any, index: any) => {
                                    return (
                                        <section className="scene" key={index}>
                                            {scene.name && <h2>{scene.name}</h2>}
                                            {scene.paragraphs.map((paragraph: any) => {
                                                return (
                                                    <p key={paragraph.id}>
                                                        {paragraph.role && <i className="role">{paragraph.role}: </i>}
                                                        {paragraph.sentences.map((sentence: any) =>
                                                            // prettier-ignore
                                                            sentence.piece? 
                                                                <Writable 
                                                                    key={sentence.id}
                                                                    id={sentence.id} 
                                                                    ref={(el) => { el && (refSentenceMap.current.set(sentence.id, el)) }} 
                                                                    sentence={sentence} 
                                                                    filled={refCurSentence.current? sentence.startTime < refCurSentence.current.startTime: false}
                                                                    showOrigin={showOrigin} 
                                                                    onComplete={handlerOnComplete} />
                                                                : <React.Fragment key={sentence.id}>{`${sentence.text} `}</React.Fragment>,
                                                        )}
                                                    </p>
                                                );
                                            })}
                                        </section>
                                    );
                                })}
                        </React.Fragment>
                    </article>
                </Scrollbars>
            </div>
            <div className="main-inner-item-aside"></div>
        </Layout>
    );
};

export default Index;
