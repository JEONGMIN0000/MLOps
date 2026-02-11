import axios from "axios";

const FileDownload = (url, fileName, params) => {
  // axios 옵션
  const options = {
    url: url,
    method: "POST",
    responseType: "blob"
  };

  // 전송할 데이터가 있으면 추가
  if (params) {
    options.data = params;
  }

  // 다운로드 파일 명
  let downloadFileName = fileName;
  if (!downloadFileName) {
    downloadFileName = "DT_PLATFORM_BLOB.blob";
  }

  axios(options).then((response) => {
    // 받아온 데이터 원형
    const blob = new Blob([response.data]);

    // blob URL 생성
    const fileObjectUrl = (window.URL && window.URL.createObjectURL) ? window.URL.createObjectURL(blob) : window.webkitURL.createObjectURL(blob);

    // 다운로드 링크 생성
    const link = document.createElement("a");
    link.href = fileObjectUrl;
    link.style.display = "none";
    link.setAttribute("download", downloadFileName);

    // Document에 추가 후 다운로드
    document.body.appendChild(link);
    link.click();
    link.remove();

    // blob 리소스 해제
    window.URL.revokeObjectURL(fileObjectUrl);
  });
}

export default FileDownload;