import React, { useState, useRef, useEffect, useImperativeHandle } from "react";
import { Input } from "antd";
import type { InputRef } from "antd";
import "./Index.scss";

const tokenize = (text: string) => {
    return (
        text
            // 拆分缩写
            .replace(/([a-zA-Z])('re|'ve|'ll|'d|'s|'m|'t)\b/g, "$1 $2")
            // 将标点和符号独立成 token
            .replace(/([:.,!?;"()[\]{}])/g, " $1 ")
            // 多空格压缩
            .replace(/\s+/g, " ")
            .trim()
    );
};

const manipulate = (sentence: any) => {
    if (!sentence) return [];
    const sentenceTemp = { ...sentence };
    sentenceTemp.text = sentenceTemp.text ? tokenize(sentenceTemp.text).split(" ") : [];
    sentenceTemp.piece = sentenceTemp.piece ? sentenceTemp.piece.split("|").map((v: string) => Number(v)) : [];
    return sentenceTemp;
};

interface WritableProps {
    id: number;
    sentence: any;
    filled?: boolean;
    showOrigin?: boolean;
    onComplete?: (id: number) => void;
}

export interface WritableRef {
    focusOnFirst: () => void;
}

// prettier-ignore
const Writable = React.forwardRef<WritableRef, WritableProps>(({ 
    id, 
    sentence, 
    filled = false, 
    showOrigin = false, 
    onComplete 
}, ref) => {
    if (!sentence) return <></>;
    const data = manipulate(sentence);
    const [pieceStack, setPieceStack] = useState<number[]>(filled? []: data.piece); 
    const refPieceStack = useRef(pieceStack);
    const refInputsMap = useRef(new Map<number, InputRef>());
    const handlerOnType = (inputText: string, index: number) => {
        const text = data.text;
        if (inputText === text[index]) {
            const pieceStack = [...refPieceStack.current];
            const pieceStackNew = pieceStack.filter((v) => v !== index);
            const curPieceIndex = pieceStack.findIndex((v) => v === index);
            const nextPieceValue = pieceStack[curPieceIndex + 1];
            setPieceStack([...pieceStackNew]);
            refInputsMap.current.get(index)?.blur();
            refInputsMap.current.get(nextPieceValue)?.focus();
            if (nextPieceValue === undefined) {
                if (onComplete) {
                    onComplete(id);
                }
            }
        }
    };
    const handlerOnClick = (index: number) => {
        const pieceStack = [...refPieceStack.current];
        const exist = pieceStack.includes(index);
        if (!exist) {
            pieceStack.push(index);
            const pieceStackSorted = pieceStack.sort((a: number, b: number) => a - b);
            setPieceStack([...pieceStackSorted]);
        }
    };
    const handlerFocusOnFirst = () => {
        const index = refPieceStack.current[0];
        if (index !== undefined) {
            refInputsMap.current.get(index)?.focus();
        }
    };
    useImperativeHandle(ref, () => ({
        focusOnFirst: handlerFocusOnFirst,
    }));
    useEffect(() => {
        refPieceStack.current = pieceStack;
    }, [pieceStack]);
    return (
        <>
            {data &&
                data.text.map((piece: string, k: number) => {
                    return data.piece.includes(k) ? (
                        // prettier-ignore
                         <React.Fragment key={k}>
                            <Input 
                                defaultValue={pieceStack.includes(k)? ``: `${piece}`}
                                ref={(el) => el && (refInputsMap.current.set(k, el))} 
                                className={showOrigin === true ? "invisible": pieceStack.includes(k)? "filling": "filled"}
                                onBlur={(e) => handlerOnType(e.target.value, k)}
                                onChange={(e) => handlerOnType(e.target.value, k)} 
                                onClick={(_) => handlerOnClick(k)}
                                style={{ width: `${piece.length + 2}ch`}} />
                            <Input 
                                value={piece}
                                className={showOrigin === true ? "visible": "invisible"}
                                disabled={true}
                                style={{ width: `${piece.length + 2}ch` }} />
                        </React.Fragment>
                    ) : (
                        /(\.|\,|\!|\?|\')/.test(piece)? 
                        <span key={k} className="mark">{piece}</span>: 
                        <React.Fragment key={k}>{` ${piece}`}</React.Fragment>
                    );
                })}
        </>
    );
});
export default Writable;
