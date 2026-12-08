import { Link } from "react-router-dom";
import { Button, Upload, Input } from "antd";
import { PlusCircleOutlined, MinusCircleOutlined, MenuFoldOutlined } from "@ant-design/icons";
import { useEffect, useRef } from "react";
import { RootState } from "../../stores";
import { useSelector, useDispatch } from "react-redux";
import { scriptList, scriptCreate, scriptRemove } from "../../api/requestAuth";
import { useParams } from "react-router-dom";
import { setList, setListParams } from "../../stores/reducers/catalog";
import { updateCatalogFolding } from "../../stores/reducers/status";
import { Scrollbars } from "react-custom-scrollbars-2";
import "./Catalog.scss";
// prettier-ignore
import { 
    updateReadCurSentence, 
    updateVocabMeaningCur, 
    updateVocabMeaningCurIndex, 
    updateVocabListenCur, 
    updateVocabListenCurIndex,
    updateExampleCur, 
    updateExampleCurIndex
} from "../../stores/reducers/status";

interface CatalogListParams {
    page: number;
    pageSize: number;
    totalPages: number;
    keyword?: string;
}

const Catalog = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const catalogList = useSelector((state: RootState) => state.catalog.list);
    const catalogListParams = useSelector((state: RootState) => state.catalog.listParams);
    const catalogFolding = useSelector((state: RootState) => state.status.catalogFolding);
    const refCatalogMap = useRef(new Map<number, HTMLElement>());
    const refScrollbar = useRef<Scrollbars>(null);
    const handlerCreate = async (file: any) => {
        if (/^(.+?)\.(mp4)$/g.test(file.name) && file.type === "video/mp4") {
            try {
                const formData = new FormData();
                formData.append("file", file);
                const res = await scriptCreate(formData);
                if (res.code === 1) {
                    apiGetCatalog(catalogListParams);
                    alert("Succeed");
                } else {
                    alert("Failed");
                }
            } catch (e: any) {
                alert(e.message);
            }
        } else {
            alert("Please upload mp4 format video.");
        }
        return false;
    };
    const handlerSearch = async (value: string) => {
        const listParamsNew = { ...catalogListParams, keyword: value };
        setListParams(listParamsNew);
        apiGetCatalog(listParamsNew);
    };
    const handlerRemove = async () => {
        const confirmed = window.confirm("Do you confirm to delete it?");
        if (confirmed) {
            const scriptId = Number(id);
            const item = catalogList.find(({ id }) => id === scriptId);
            if (item) {
                scriptRemove({ id: scriptId }).then((res) => {
                    if (res.code === 1) {
                        apiGetCatalog(catalogListParams);
                    } else {
                        alert("Failed.");
                    }
                });
            }
        }
    };
    const handlerMenuFold = () => {
        dispatch(updateCatalogFolding(!catalogFolding));
    };
    const handlerClearStatus = () => {
        dispatch(updateReadCurSentence(null));
        dispatch(updateVocabMeaningCur(null));
        dispatch(updateVocabMeaningCurIndex(0));
        dispatch(updateVocabListenCur(null));
        dispatch(updateVocabListenCurIndex(0));
        dispatch(updateExampleCur(null));
        dispatch(updateExampleCurIndex(0));
    };
    const apiGetCatalog = async (catalogListParams: CatalogListParams) => {
        const res = await scriptList({
            page: catalogListParams.page,
            pageSize: catalogListParams.pageSize,
            keyword: catalogListParams.keyword,
        });
        if (res.code === 1) {
            dispatch(setList(res.data.list));
            dispatch(setListParams(res.data.listParams));
        }
    };
    useEffect(() => {
        apiGetCatalog(catalogListParams);
    }, []);
    useEffect(() => {
        const item = catalogList.find((item: any) => item.id == id);
        if (item) {
            const dom = refCatalogMap.current.get(item.id);
            if (dom) {
                const scrollTop = refScrollbar.current?.getScrollTop() || 0;
                const scrollTopPointValue = scrollTop + dom.getBoundingClientRect().top - 200;
                refScrollbar.current?.scrollTop(scrollTopPointValue);
            }
        }
    }, [catalogList]);
    return (
        <aside id="catalog" className={catalogFolding ? `folding` : ``}>
            <div className="upload">
                <Upload className="create" showUploadList={false} beforeUpload={handlerCreate}>
                    <Button icon={<PlusCircleOutlined />} />
                </Upload>
                <Button className="remove" icon={<MinusCircleOutlined />} onClick={handlerRemove} />
            </div>
            <div className="search">
                <Input className="search-btn" value={catalogListParams.keyword} onChange={(e) => handlerSearch(e.target.value)} allowClear />
                <Button className="fold-btn" icon={<MenuFoldOutlined />} onClick={handlerMenuFold} />
            </div>
            <Scrollbars className="menu" style={{ height: "calc(100vh - 100px)" }} ref={refScrollbar}>
                {catalogList.map((item, key) =>
                    // prettier-ignore
                    <Link 
                        key={key} 
                        to={`/read/${item.id}`} 
                        onClick={handlerClearStatus}
                        ref={(el) => { el && (refCatalogMap.current.set(item.id, el)) }} 
                        className={item.id === Number(id) ? `item active` : `item`}>
                            {catalogFolding ? `` : `[${item.studyCount}] ${item.name}`}
                    </Link>,
                )}
            </Scrollbars>
        </aside>
    );
};

export default Catalog;
