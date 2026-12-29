# 나의 강의실 0.2.0 업데이트
2026년 12월 29일 · 0.1.0용 추가 파일입니다. 빈 저장소에서는 동작하지 않습니다.

1. 기존 GitHub Desktop의 Lecture_app_chatGPT 저장소에서 수정 중인 내용이 있다면 먼저 커밋해 두세요.
2. Show in Explorer로 index.html이 있는 위치를 열고 압축을 푼 ai, js, style.css, sw.js, UPDATE.md를 그 위치에 복사하세요. 같은 이름의 폴더는 병합하고 파일은 덮어씁니다. 기존 js 폴더를 지우지 마세요.
3. GitHub Desktop에서 변경 목록을 확인하고 Commit to main과 Push origin을 차례로 누르세요. 학교 설정과 교수자 잠금 파일은 교체하지 않습니다.
4. 배포 후 https://jeonyn1219.github.io/Lecture_app_chatGPT/ 에서 학생 → 학교 → 학기 → 운동과 다이어트 → 강의실 입장 → 식사 · 운동 기록과 코칭을 누르세요. 이전 화면이면 모든 앱 탭을 닫고 다시 여세요. 파일을 더블클릭하면 브라우저에서 이미지 분석을 차단할 수 있습니다.
5. 사진에서 틀린 음식이 나오면 음식 검색하기를 누르세요. 목록에 없으면 포장지 등의 열량을 직접 입력하세요. 후보 선택, 섭취량 확인, 목록 추가 후 최종 저장해야 기록에 반영됩니다. 음식별로 반복해서 추가하세요. 제공량은 자동 추정하지 않습니다.

## 변경 범위
- js/app.js와 style.css에 수업 메뉴와 일지 화면을 연결했습니다. sw.js는 캐시 버전을 바꿉니다.
- js/health.js는 식사와 운동, 일별 소비 추정, 규칙 기반 해설 3단계, 최근 30개 기록일과 CSV를 제공합니다. 운동 시간은 홈 주간 합계에 반영됩니다. 워치의 활동 열량은 운동과 일상을 포함한 값으로 처리합니다.
- js/db.js는 USDA FoodData Central SR Legacy 2018 자료 중 에너지 값이 있는 7,793건을 사용합니다. 일부 항목에 검색용 한국어 이름을 붙였습니다. 영문 설명과 조리법을 확인하세요. https://fdc.nal.usda.gov/
- js/photo.js와 ai 폴더는 기기 내 분류 기능입니다. 사진 전체에서 중앙 정사각형을 사용합니다. 최대 5개 후보를 보여 줍니다. 최고 분류 점수 0.18 미만은 검색으로 안내합니다. 이 기준은 화면 표시용이며 정확도를 뜻하지 않습니다. 잘못된 후보가 나올 수 있습니다. 모델 및 실행 파일의 최초 전송량은 약 100 MB입니다. 사진 파일은 저장하거나 전송하지 않습니다.
- 최초 분석은 Wi-Fi 환경을 권장합니다. 기기 성능, 브라우저 지원, 캐시 공간에 따라 지연되거나 실패할 수 있습니다. 분석 중에도 검색이 가능합니다.
- 기록은 같은 브라우저에서 공유됩니다. 실명이나 민감한 정보를 공용 기기에 입력하지 마세요. 브라우저 저장소를 지우면 기록이 사라집니다.
- 아직 지원하지 않는 기능은 생성형 AI 상담, 자동 중량 및 다중 음식 인식, 영양표 OCR, 바코드, 인바디 해석, 자동 운동 처방, 학생별 서버 계정 및 교수자 통계입니다.

## 배포 자료
- ONNX Runtime Web 1.17.3 Microsoft, MIT (ai/MIT.txt). https://github.com/microsoft/onnxruntime
- onnx-community/swin-finetuned-food101-ONNX, aspis 기반, Apache 2.0 (ai/Apache.txt). https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX
- model_quantized.onnx를 전송용으로 part00부터 part04까지 나누었습니다. 원본 가중치는 변경하지 않았습니다. 클래스 및 전처리는 config.json과 preprocessor_config.json을 참고하세요.
