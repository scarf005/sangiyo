import { expect, test } from "vite-plus/test"
import { crawlJobsFromHtml, parseCrawlJobs } from "./crawl_jobs.ts"
import { parseJobs } from "./parse_jobs.ts"

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<response>
	<header><resultCode>00</resultCode><resultMsg>NORMAL SERVICE.</resultMsg></header>
	<body>
		<items>
			<item>
				<bokrihs>국민연금, 고용보험</bokrihs>
				<ccdatabalsaengDtm>20240305</ccdatabalsaengDtm>
				<cjhakryeok>고등학교졸업</cjhakryeok>
				<cygonggoNo>2000000339689</cygonggoNo>
				<cyjemokNm>성실한 &lt;특례병&gt;을 모십니다.</cyjemokNm>
				<damdangjaFnm>장성우</damdangjaFnm>
				<ddeopmuNm>주조관련 지원</ddeopmuNm>
				<ddjyeonrakcheoNo>070-4020-8103</ddjyeonrakcheoNo>
				<eopcheNm>대신금속(주)</eopcheNm>
				<eopjongGbcd>12105</eopjongGbcd>
				<eopjongGbcdNm>민영방산</eopjongGbcdNm>
				<geunmujysido>경상남도</geunmujysido>
				<geunmujy>경상남도 창원시</geunmujy>
				<gmjybjusoCd>4812112900</gmjybjusoCd>
				<gyeongryeokGbcdNm>신입</gyeongryeokGbcdNm>
				<gyjogeonCd>11</gyjogeonCd>
				<gyjogeonCdNm>3000~3200만원</gyjogeonCdNm>
				<jeopsubb>병역일터 이력서, 우편</jeopsubb>
				<magamDt>20240331</magamDt>
				<yeokjongBrcd>006</yeokjongBrcd>
				<yeokjongBrcdNm>현역</yeokjongBrcdNm>
				<yowonGbcd>1</yowonGbcd>
				<yowonGbcdNm>산업기능요원</yowonGbcdNm>
				<yuhyoYn>Y</yuhyoYn>
			</item>
			<item>
				<cygonggoNo>2000000339690</cygonggoNo>
				<cyjemokNm>이하</cyjemokNm>
				<ddeopmuNm>x</ddeopmuNm>
				<gyjogeonCdNm>2500만원이하</gyjogeonCdNm>
			</item>
		</items>
	</body>
</response>`

test("parseJobs() converts API XML into items", () => {
	const [first, second] = parseJobs(xml)
	expect(first).toMatchObject({
		채용번호: 2000000339689,
		채용제목: "성실한 <특례병>을 모십니다.",
		복리후생: ["국민연금", "고용보험"],
		최초발생일: "2024-03-05T00:00:00.000Z",
		최소급여: 3000,
		최대급여: 3200,
		접수방법: ["병역일터 이력서", "우편"],
		마감일자: "2024-03-31T00:00:00.000Z",
	})
	expect(second).toMatchObject({ 최소급여: 0, 최대급여: 2500 })
})

test("parseJobs() rejects an API error code", () => {
	const failed = xml.replace("<resultCode>00", "<resultCode>30")
	expect(() => parseJobs(failed)).toThrow("30")
})

const table = (rows: [string, string][]) =>
	`<table>${rows.map(([th, td]) => `<tr><th>${th}</th><td>${td}</td></tr>`).join("")}</table>`

const detailHtml = `<div id="content"><div class="step1">
	${table([["주소", "경남 창원시"]])}
	${table([
		["전직자 채용가능", "가능"],
		["식사비(지급)", "지급"],
		["자격증", "없음"],
	])}
	<table></table><table></table><table></table>
	<table><tr><td>첫줄&amp;<br>둘째줄 </td></tr></table>
</div></div>`

test("parseCrawlJobs() reads the detail tables", () => {
	expect(parseCrawlJobs(crawlJobsFromHtml(detailHtml))).toEqual({
		주소: "경남 창원시",
		전직자_채용가능: "가능",
		식사비지급: "지급",
		자격증: "없음",
		비고: "첫줄&\n둘째줄",
	})
})

test("parseCrawlJobs() returns null for a closed posting", () => {
	const closed = `<div id="content"><div class="step1">${table([["a", "b"]])}</div></div>`
	expect(parseCrawlJobs(crawlJobsFromHtml(closed))).toBeNull()
})
