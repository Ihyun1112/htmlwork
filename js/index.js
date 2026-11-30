

        
    // -> responseText 결과값을 main 태그의 공간에 해당값을 삽입한다
    //     // .)

    //내가 할 사항(li를 클릭할 때 -> textContent 확인하고
    //querySelectorAll은 한개 이상의 모든 태그를 배열로 리턴하는 함수
    lis=document.querySelectorAll("header li");
    //이벤트 등록
    page=""    
    lis.forEach(element => {
        element.addEventListener("click", function(){
            //textContent -> element에 저장됨
            console.log(element.textContent);
            // -> ajax통신을 이용하여 textContent의 값과 일치하는 페이지를 확인하고 로드한후
            if(element.textContent == "홈"){
                console.log("홈에 들어왔습니다");
                page="main.html";
            }
            else if(element.textContent == "로그인"){
                console.log("로그인에 들어왔습니다");
                page="login.html";
            }
            else if(element.textContent == "회원가입"){
                console.log("회원가입에 들어왔습니다");
                page="member.html";
            }
            else if(element.textContent == "게시판"){
                console.log("게시판에 들어왔습니다");
                page="board2.html";
            }
            else{
                // 
            }

        const xhttp = new XMLHttpRequest();
        xhttp.open("get","/js/"+page);
        xhttp.send();
        console.log("페이지",page);
                    
        //readystate가 바뀔 때 처리됨
        xhttp.onreadystatechange=function(){
        //수신했을 때 처리
        console.log("받은값:",xhttp.responseText);
        let main = document.getElementById("main");
        console.log("메인",main)
        main.innerHTML=xhttp.responseText;
        //document.getElementById("main").innerHTML=xhttp.responseText
        }
    })
});
function sendQuestion(){
    const result=document.getElementById("result");
    const question=document.getElementById("question");
    //<textarea> </textarea>는 태그가 열고 닫음에도 불구하고 value를 사용한다.
    // console.log(question.textContent);
    if (question.value.trim() !== ""){
        // alert("내용이 있네요.");
    const body={"model": "k-exaone_v2.5","messages": [{"role": "system","content":"당신은 간결하고 정확하게 답변하는 기술 어시스턴트입니다. 답변시 한글로 답변"},
        {"role": "user","content": `${question.value.trim()} 100자 이내 답변`}],
        "max_tokens": 2048,"temperature": 0.7};

        apikey="sk-vnfNOqTEh-3R6ALJPM04i0y8xN5j0_PrRWkyUbBy1bU"
        xhttp = new XMLHttpRequest();
        xhttp.open("POST","http://127.0.0.1:3000/api/chat",true); //proxy 서버에 접속
        xhttp.setRequestHeader("Authorization",`Bearer ${apikey}`);
        xhttp.setRequestHeader("Content-Type","application/json");
        xhttp.send(JSON.stringify(body));
        xhttp.onload=function(){
        obj=JSON.parse(xhttp.responseText); //parse 함수는 객체로 변경해주는 역할을 하며 접근성의 편의성
        // result.innerText=obj.choices[0]["message"]["content"].trim();
        result.textContent=obj.choices[0]["message"]["content"].trim();
        }
    }
    else{
        alert("내용이 없네요.");
        question.focus();
        return;
    }
}