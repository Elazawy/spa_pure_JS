const listOfVidsElm = document.getElementById("listOfRequests");

function renderSingleVidReq(vidInfo, isPrepend = false) {
  const vidReqContainerElm = document.createElement("div");
  vidReqContainerElm.innerHTML = `
    <div class="card mb-3">
      <div class="card-body d-flex justify-content-between flex-row">
        <div class="d-flex flex-column">
          <h3>${vidInfo.topic_title}</h3>
          <p class="text-muted mb-2">${vidInfo.topic_details}</p>
          <p class="mb-0 text-muted">
            ${
              vidInfo.expected_result &&
              `<strong>Expected results:</strong> ${vidInfo.expected_result}`
            }
          </p>
        </div>
        <div class="d-flex flex-column text-center">
          <a id="voteUp_${vidInfo._id}" class="btn btn-link">🔺</a>
          <h3 id="scoreVote_${vidInfo._id}">${vidInfo.votes.ups - vidInfo.votes.downs}</h3>
          <a id="voteDown_${vidInfo._id}" class="btn btn-link">🔻</a>
        </div>
      </div>
      <div class="card-footer d-flex flex-row justify-content-between">
        <div>
          <span class="text-info">${vidInfo.status.toUpperCase()}</span>
          &bullet; added by <strong>${vidInfo.author_name}</strong> on
          <strong>${new Date(vidInfo.submit_date).toLocaleDateString()}</strong>
        </div>
        <div
              class="d-flex justify-content-center flex-column 408ml-auto mr-2"
            >
            <div class="badge badge-success">
                  ${vidInfo.target_level}
            </div>
        </div>
      </div>
    </div>
  `;
  if (isPrepend) {
    listOfVidsElm.prepend(vidReqContainerElm);
  } else {
    listOfVidsElm.appendChild(vidReqContainerElm);
  }

  const voteUpBtn = document.getElementById(`voteUp_${vidInfo._id}`);
  const voteDownBtn = document.getElementById(`voteDown_${vidInfo._id}`);
  const scoreVote = document.getElementById(`scoreVote_${vidInfo._id}`);

  // Enabling voting up and down
  voteUpBtn.addEventListener("click", async (e) => {
    const voteResponse = await fetch(
      "http://localhost:7777/video-request/vote",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: vidInfo._id,
          vote_type: "ups",
        }),
      },
    );
    const votes = await voteResponse.json();
    scoreVote.innerText = votes.ups - votes.downs;
  });
  voteDownBtn.addEventListener("click", async (e) => {
    const voteResponse = await fetch(
      "http://localhost:7777/video-request/vote",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: vidInfo._id,
          vote_type: "downs",
        }),
      },
    );
    const votes = await voteResponse.json();
    scoreVote.innerText = votes.ups - votes.downs;
  });
}
async function loadAllVidReqs(sortBy = "new") {
  listOfVidsElm.innerHTML = "";
  const videoRequests = await fetch(`http://localhost:7777/video-request?sortBy=${sortBy}`);
  const videoRequestsData = await videoRequests.json();
  videoRequestsData.forEach((vidInfo) => {
    renderSingleVidReq(vidInfo);
  });
}
document.addEventListener("DOMContentLoaded", async () => {
  const formVideoRequest = document.getElementById("formVideoRequest");
  // Sorting By
  const sortByElms = document.querySelectorAll('[id*="sort_by_"]');
  loadAllVidReqs();
  sortByElms.forEach((sortByElm) => {
    sortByElm.addEventListener("click", async (e) => {
      e.preventDefault();
      const sortBy = e.target.id.split("_")[2];
      loadAllVidReqs(sortBy);
      e.target.classList.add("active");
      // Remove active class from the other sort button
      sortByElms.forEach((otherSortByElm) => {
        if (otherSortByElm.id !== e.target.id) {
          otherSortByElm.classList.remove("active");
        }
      });
    });
  });
  // Submit form data to the server
  formVideoRequest.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(formVideoRequest);
    const newVidReq = await fetch("http://localhost:7777/video-request", {
      method: "POST",
      body: formData,
    });
    // Display the new video request immediately after submission
    const newVidReqData = await newVidReq.json();
    renderSingleVidReq(newVidReqData, true);
  });
});
