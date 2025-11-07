/**
 * 导出数据为CSV格式文件
 * @param rows - 要导出的数据行数组，每行应为键值对对象
 * @param filename - 导出文件的名称，默认为"peptide.csv"
 */
export function exportCSV(rows: any[], filename = "peptide.csv") {
    // 提取第一行对象的键作为CSV表头
    const header = Object.keys(rows[0]).join(",");
    // 将每行数据的值转换为CSV格式并拼接
    const body = rows.map((r) => Object.values(r).join(",")).join("\n");
    // 创建CSV格式的Blob对象
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8;" });
    download(blob, filename);
}

/**
 * 导出数据为JSON格式文件
 * @param obj - 要导出的JSON对象
 * @param filename - 导出文件的名称，默认为"peptide.json"
 */
export function exportJSON(obj: any, filename = "peptide.json") {
    // 将对象序列化为格式化的JSON字符串并创建Blob对象
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    download(blob, filename);
}

/**
 * 下载Blob对象为文件
 * @param blob - 要下载的Blob对象
 * @param filename - 下载文件的名称
 */
function download(blob: Blob, filename: string) {
    // 创建对象URL并触发浏览器下载
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    // 释放创建的对象URL资源
    URL.revokeObjectURL(url);
}
