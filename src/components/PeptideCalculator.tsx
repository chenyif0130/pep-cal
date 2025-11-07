
import React, { useState } from "react";
import { Input, InputNumber, Radio, Button, Statistic, Modal, Form, message, Space } from "antd";
import { parseSequence } from "../utils/parser";
import { calculate, MassType } from "../utils/calculator";
import { HistoryTable, HistoryItem } from "./HistoryTable";

/**
 * 本地存储历史记录的键名
 */
const STORAGE_KEY = "peptide-history";

/**
 * 肽段质量计算器主组件
 * 
 * 提供用户界面用于输入肽段序列、设置电荷数与质量类型，并进行质量及质荷比的计算。
 * 同时展示最近五次计算的历史记录。
 */
export const PeptideCalculator: React.FC = () => {
    /**
     * 当前输入的肽段序列字符串状态
     */
    const [seq, setSeq] = useState("");

    /**
     * 用户设定的电荷数量，默认为 1
     */
    const [charge, setCharge] = useState(1);

    /**
     * 使用的质量类型：'average' 表示平均质量，'mono' 表示单同位素质量
     */
    const [massType, setMassType] = useState<MassType>("average");

    /**
     * 存储当前计算结果（总质量和 m/z）
     */
    const [result, setResult] = useState<{ total: number; mz: number } | null>(null);

    /**
     * 历史记录列表，从 localStorage 初始化
     */
    const [history, setHistory] = useState<HistoryItem[]>(() => {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    });

    /**
     * 执行肽段质量计算逻辑
     * 
     * 包括解析序列、校验合法性、执行计算并更新结果和历史记录。
     * 若存在非法字符或格式问题将弹出提示信息。
     */
    const doCalculate = () => {
        if (!seq.trim()) return;

        // 解析输入的肽段序列
        const parsed = parseSequence(seq);
        console.log("【DEBUG】parse result:", parsed); // ← 新增

        // 检查是否解析成功
        if (!parsed.success) {
            let content = "";
            if (parsed.type === 'illegal') {
                content = `第 ${parsed.position + 1} 位字符 '${parsed.invalid}' 不是有效的氨基酸符号`;
            } else if (parsed.type === 'unknown') {
                content = `无法识别 '${parsed.invalid}'，请检查输入序列`;
            } else if (parsed.type === 'mixed') {
                content = `输入格式不一致，请统一使用一种格式（如全单字母或全三字母）`;
            }
            Modal.error({ title: "序列错误", content });
            return; // ⚠️ 必须加 return，阻止后续计算
        }

        // 正确解析后开始计算
        const { total, mz } = calculate(parsed.arr, charge, massType);
        setResult({ total, mz });

        // 检测是否存在模糊氨基酸（X/B/Z），若有则给出警告
        const hasAmbiguous = parsed.arr.some(aa => ["X", "B", "Z"].includes(aa.oneLetterCode));
        if (hasAmbiguous) {
            message.warning("序列中包含模糊氨基酸（X/B/Z），质量为估算值，请谨慎使用！");
        }

        // 构造新的历史项并更新历史记录（最多保留5条）
        const item: HistoryItem = {
            seq,
            charge,
            massType,
            total,
            mz,
            time: new Date().toLocaleString(),
        };
        const next = [item, ...history].slice(0, 5);
        setHistory(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    };

    /**
     * 清除当前输入和计算结果
     */
    const handleClear = () => {
        setSeq("");
        setResult(null);
    };

    return (
        <div style={{ maxWidth: 600, margin: "32px auto" }}>
            <Form layout="vertical">
                <Form.Item label="肽段序列">
                    <Input.TextArea
                        rows={3}
                        value={seq}
                        onChange={(e) => setSeq(e.target.value)}
                        placeholder="支持单字母/三字母/全称/分子式连续输入"
                    />
                </Form.Item>
                <Form.Item label="带电量">
                    <InputNumber
                        min={1}
                        value={charge}
                        onChange={(v) => setCharge(v || 1)}
                        style={{ width: "100%" }}
                    />
                </Form.Item>
                <Form.Item label="质量类型">
                    <Radio.Group
                        value={massType}
                        onChange={(e) => setMassType(e.target.value)}
                    >
                        <Radio value="average">平均质量</Radio>
                        <Radio value="mono">单同位素质量</Radio>
                    </Radio.Group>
                </Form.Item>

                <Space>
                    <Button type="primary" onClick={doCalculate}>
                        计算
                    </Button>
                    <Button onClick={handleClear}>清空</Button>
                </Space>
            </Form>

            {/* 显示计算结果 */}
            {result && (
                <div style={{ marginTop: 24 }}>
                    <Statistic title="总质量" value={result.total.toFixed(4)} />
                    <Statistic title="质荷比 (m/z)" value={result.mz.toFixed(4)} />
                </div>
            )}

            {/* 展示历史记录表格 */}
            <HistoryTable list={history} />
        </div>
    );
};
