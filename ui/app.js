// 1. Add the standardization function
function standardizeClassName(name) {
    // 1. Convert to lowercase
    // 2. Replace all spaces with underscores
    return name.toLowerCase().replace(/\s/g, '_');
}

Dropzone.autoDiscover = false;

function init() {
    let dz = new Dropzone("#dropzone", {
        url: "/",
        maxFiles: 1,
        addRemoveLinks: true,
        dictDefaultMessage: "Some Message",
        autoProcessQueue: false
    });
    
    dz.on("addedfile", function() {
        if (dz.files[1]!=null) {
            dz.removeFile(dz.files[0]);         
        }
    });

    dz.on("complete", function (file) {
        let imageData = file.dataURL;
        
        var url = "http://127.0.0.1:5000/classify_image";

        $.post(url, {
            image_data: imageData
        },function(data, status) {
            
            console.log(data);
            if (!data || data.length==0) {
                $("#resultHolder").hide();
                $("#divClassTable").hide();          
                $("#error").show();
                return;
            }
            // let players = ["lionel_messi", "maria_sharapova", "roger_federer", "serena_williams", "virat_kohli"]; // This line is not used
            
            let match = null;
            let bestScore = -1;
            for (let i=0;i<data.length;++i) {
                let maxScoreForThisClass = Math.max(...data[i].class_probability);
                if(maxScoreForThisClass>bestScore) {
                    match = data[i];
                    bestScore = maxScoreForThisClass;
                }
            }
            if (match) {
                $("#error").hide();
                $("#resultHolder").show();
                $("#divClassTable").show();
                
                // 2. Use the name from the dictionary to look up the data-player element,
                //    but standardize the name from the model's result (match.class) first.
                //    This assumes the HTML data-player attribute is in the underscore format.
                let standardizedMatchClass = standardizeClassName(match.class);
                $("#resultHolder").html($(`[data-player="${standardizedMatchClass}"`).html());
                
                let classDictionary = match.class_dictionary;
                for(let personName in classDictionary) {
                    let index = classDictionary[personName];
                    let proabilityScore = match.class_probability[index];
                    
                    // 3. Ensure the personName from the dictionary is also standardized 
                    //    to match the HTML ID format (e.g., score_cristiano_ronaldo).
                    let standardizedNameForScore = standardizeClassName(personName);
                    
                    let elementName = "#score_" + standardizedNameForScore;
                    
                    // Format the probability to show 2 decimal places and a percent sign
                    let formattedScore = proabilityScore.toFixed(2) + "%"; 
                    
                    $(elementName).html(formattedScore);
                }
            }
            // dz.removeFile(file);         
        });
    });

    $("#submitBtn").on('click', function (e) {
        dz.processQueue();         
    });
}

$(document).ready(function() {
    console.log( "ready!" );
    $("#error").hide();
    $("#resultHolder").hide();
    $("#divClassTable").hide();

    init();
});