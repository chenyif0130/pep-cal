import React from "react";
import { Table, Button, Space } from "antd";
import { exportCSV, exportJSON } from "../utils/exporter";

export interface HistoryItem {
    seq: string;
    charge: number;
    massType: string;
    total: number;
    mz: number;
    time: string;
}

export const HistoryTable: React.FC<{ list: HistoryItem[] }> = ({ list }) => {
    const cols = [
        { title: "序列", dataIndex: "seq", key: "seq" },
        { title: "电荷", dataIndex: "charge", key: "charge" },
        { title: "质量类型", dataIndex: "massType", key: "massType" },
        { title: "总质量", dataIndex: "total", key: "total", render: (v: number) => v.toFixed(4) },
        { title: "质荷比", dataIndex: "mz", key: "mz", render: (v: number) => v.toFixed(4) },
        { title: "时间", dataIndex: "time", key: "time" },
    ];
    return (
        <div style={{ marginTop: 24 }}>
            <Space style={{ marginBottom: 8 }}>
                <Button onClick={() => exportCSV(list)}>导出CSV</Button>
                <Button onClick={() => exportJSON(list)}>导出JSON</Button>
            </Space>
            <Table
                rowKey={(r) => r.time}
                columns={cols}
                dataSource={list}
                size="small"
                pagination={{ pageSize: 5 }}
            />
        </div>
    );
};